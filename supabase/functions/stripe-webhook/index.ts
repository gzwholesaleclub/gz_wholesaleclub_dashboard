import Stripe from "npm:stripe";
import { createClient } from "jsr:@supabase/supabase-js@2";
// ---------------- ENV CONFIG ----------------
const STRIPE_SECRET = Deno.env.get("STRIPE_SECRET_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET");
const stripe = new Stripe(STRIPE_SECRET, {
  apiVersion: "2024-06-20"
});
Deno.serve(async (req)=>{
  if (req.method !== "POST") return new Response("Method not allowed", {
    status: 405
  });
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", {
    status: 400
  });
  const body = await req.text();
  let event;
  // 1. Verify Stripe Signature
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, WEBHOOK_SECRET);
  } catch (err) {
    console.error(`❌ Signature Verification Failed: ${err.message}`);
    return new Response(`Webhook Error: ${err.message}`, {
      status: 400
    });
  }
  const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
  const pi = event.data.object;
  // Extract Metadata
  const paymentType = pi.metadata?.payment_type;
  const referenceId = pi.metadata?.reference_id;
  const supabaseUserId = pi.metadata?.supabase_user_id;
  // --- 🛡️ STEP 2: IDEMPOTENCY LOCK (LOG FIRST) ---
  const { error: logError } = await supabaseAdmin.from("webhook_logs").insert({
    stripe_event_id: event.id,
    event_type: event.type,
    user_id: supabaseUserId,
    stripe_payment_intent_id: pi.id,
    payload: pi,
    status: 'processing'
  });
  // If Postgres returns error 23505 (Unique Violation), we've already handled this event.
  if (logError?.code === '23505') {
    console.log(`♻️ Duplicate event ignored: ${event.id}`);
    return new Response(JSON.stringify({
      received: true,
      duplicate: true
    }), {
      status: 200
    });
  }
  try {
    switch(event.type){
      case "payment_intent.succeeded":
        {
          console.log(`💰 Processing Success: ${pi.id} | Type: ${paymentType}`);
          // 🛡️ DOUBLE LOCK: Update Ledger only if not already success
          const { data: ledger, error: ledgerError } = await supabaseAdmin.from("stripe_payments").update({
            status: "success",
            updated_at: new Date().toISOString()
          }).eq("stripe_payment_intent_id", pi.id).neq("status", "success").select().maybeSingle();
          if (ledgerError) throw ledgerError;
          if (!ledger) {
            console.log("⚠️ Payment already marked as success in ledger. Skipping business logic.");
            break;
          }
          // --- 3. Update Business Tables ---
          if (paymentType === "order") {
            await supabaseAdmin.from("orders").update({
              online_payment_status: "success",
              amount_paid_online: pi.amount / 100,
              updated_at: new Date().toISOString()
            }).eq("id", referenceId);
          } else if (paymentType === "membership") {
            await supabaseAdmin.from("membership_payments").update({
              status: "success",
              updated_at: new Date().toISOString()
            }).eq("id", referenceId);
            // Activate membership logic
            if (supabaseUserId) {
              const { error: rpcError } = await supabaseAdmin.rpc("activate_regular_membership", {
                p_user_id: supabaseUserId
              });
              if (rpcError) console.error("RPC Activation Failed:", rpcError);
            }
          }
          break;
        }
      case "payment_intent.payment_failed":
        {
          const errorMsg = pi.last_payment_error?.message || "Payment declined";
          await supabaseAdmin.from("stripe_payments").update({
            status: "failed",
            metadata: {
              ...pi.metadata,
              failure_reason: errorMsg
            },
            updated_at: new Date().toISOString()
          }).eq("stripe_payment_intent_id", pi.id);
          if (paymentType === "membership") {
            await supabaseAdmin.from("membership_payments").update({
              status: "failed"
            }).eq("id", referenceId);
          }
          break;
        }
      case "payment_intent.processing":
      case "payment_intent.requires_action":
        {
          // Sync the 'In-Flight' status to the ledger
          await supabaseAdmin.from("stripe_payments").update({
            status: event.type.split('.')[1]
          }).eq("stripe_payment_intent_id", pi.id).neq("status", "success");
          break;
        }
      case "payment_intent.canceled":
        {
          await supabaseAdmin.from("stripe_payments").update({
            status: "canceled"
          }).eq("stripe_payment_intent_id", pi.id);
          break;
        }
    }
    // --- 🏁 STEP 4: MARK AS PROCESSED ---
    await supabaseAdmin.from("webhook_logs").update({
      status: 'processed'
    }).eq("stripe_event_id", event.id);
  } catch (err) {
    console.error("❌ Webhook Handler Error:", err.message);
    // Log the error to the webhook table for debugging
    await supabaseAdmin.from("webhook_logs").update({
      status: 'error',
      error_message: err.message
    }).eq("stripe_event_id", event.id);
    // Return 500 so Stripe retries the webhook later
    return new Response("Internal Server Error", {
      status: 500
    });
  }
  return new Response(JSON.stringify({
    received: true
  }), {
    headers: {
      "Content-Type": "application/json"
    },
    status: 200
  });
});
