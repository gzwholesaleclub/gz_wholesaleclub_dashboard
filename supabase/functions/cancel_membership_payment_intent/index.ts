import Stripe from "npm:stripe";
import { createClient } from "jsr:@supabase/supabase-js@2";

const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" });

Deno.serve(async (req) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    // 1. Authenticate user from JWT
    const authHeader = req.headers.get("Authorization");
    const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({
        status: "error",
        details: "Unauthorized access token",
        reasonPhrase: "Unauthorized"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 });
    }

    const { stripe_payment_intent_id } = await req.json();

    if (!stripe_payment_intent_id) {
      return new Response(JSON.stringify({
        status: "error",
        details: "stripe_payment_intent_id is a required parameter",
        reasonPhrase: "Missing parameters"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // 1.5 Fetch the membership payment ID and verify ownership
    const { data: paymentRecord, error: dbErr } = await supabaseAdmin
      .from("stripe_payments")
      .select("membership_payments_id")
      .eq("stripe_payment_intent_id", stripe_payment_intent_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (dbErr || !paymentRecord) {
      return new Response(JSON.stringify({
        status: "error",
        details: "Payment intent record not found or does not belong to this user",
        reasonPhrase: "Payment intent lookup failed"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 404 });
    }

    const membership_payment_id = paymentRecord.membership_payments_id;

    // 2. Fetch the live status directly from Stripe
    let intent;
    try {
      intent = await stripe.paymentIntents.retrieve(stripe_payment_intent_id);
    } catch (stripeErr: any) {
      return new Response(JSON.stringify({
        status: "error",
        details: `Stripe lookup failed: ${stripeErr.message}`,
        reasonPhrase: "Stripe lookup failed"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 });
    }

    // Map Stripe's 'succeeded' status to 'success' (the DB enum value)
    const dbStatus = intent.status === "succeeded" ? "success" : intent.status;

    // 3. Evaluate State and Act
    // CASE A: If the payment already went through or is locked in processing, block cancellation
    if (["success", "processing", "requires_action"].includes(dbStatus)) {
      // Sync local ledger to match reality so the DB stays accurate
      await supabaseAdmin
        .from("stripe_payments")
        .update({ status: dbStatus })
        .eq("stripe_payment_intent_id", stripe_payment_intent_id);

      // If it has succeeded, also sync the membership_payments table status
      if (dbStatus === "success") {
        await supabaseAdmin
          .from("membership_payments")
          .update({
            status: "success",
            updated_at: new Date().toISOString()
          })
          .eq("id", membership_payment_id)
          .eq("user_id", user.id);
      }

      return new Response(JSON.stringify({
        status: "error",
        details: "Cannot cancel payment: Your card payment is already processing or completed.",
        reasonPhrase: "Payment track locked"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 409 });
    }

    // CASE B: If it is still open, cancel it permanently on Stripe's end
    if (["requires_payment_method", "requires_confirmation"].includes(intent.status)) {
      try {
        const canceledIntent = await stripe.paymentIntents.cancel(stripe_payment_intent_id);
        if (canceledIntent.status !== "canceled") {
          return new Response(JSON.stringify({
            status: "error",
            details: "Stripe rejected the intent cancellation request.",
            reasonPhrase: "Stripe rejection"
          }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 });
        }
      } catch (cancelErr: any) {
        return new Response(JSON.stringify({
          status: "error",
          details: `Stripe execution failure during cancellation: ${cancelErr.message}`,
          reasonPhrase: "Stripe cancellation failed"
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 });
      }
    }

    // 4. Update the Database records
    // Update the stripe_payments ledger entry to 'canceled'
    const { error: ledgerUpdateError } = await supabaseAdmin
      .from("stripe_payments")
      .update({ status: "canceled" })
      .eq("stripe_payment_intent_id", stripe_payment_intent_id)
      .eq("user_id", user.id);

    if (ledgerUpdateError) {
      return new Response(JSON.stringify({
        status: "error",
        details: `Ledger modification failure: ${ledgerUpdateError.message}`,
        reasonPhrase: "Failed to update ledger"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 });
    }

    // Update the membership payment itself to 'failed' to reflect cancellation (matches enum constraints)
    const { error: membershipUpdateError } = await supabaseAdmin
      .from("membership_payments")
      .update({ 
        status: "failed",
        updated_at: new Date().toISOString()
      })
      .eq("id", membership_payment_id)
      .eq("user_id", user.id);

    if (membershipUpdateError) {
      return new Response(JSON.stringify({
        status: "error",
        details: `Membership payment status mutation failure: ${membershipUpdateError.message}`,
        reasonPhrase: "Failed to update membership payment status"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 });
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Membership payment track safely voided." 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (err: any) {
    console.error(err);

    // Catch-all response block for unexpected code failures
    return new Response(JSON.stringify({
      status: "error",
      details: err.message,
      reasonPhrase: err.message
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 });
  }
});
