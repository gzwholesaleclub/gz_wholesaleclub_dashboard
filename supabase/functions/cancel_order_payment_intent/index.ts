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

    const { order_id, stripe_payment_intent_id } = await req.json();

    if (!order_id || !stripe_payment_intent_id) {
      return new Response(JSON.stringify({
        status: "error",
        details: "order_id and stripe_payment_intent_id are required parameters",
        reasonPhrase: "Missing parameters"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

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

    // 3. Evaluate State and Act
    // CASE A: If the payment already went through or is locked in processing, block cancellation
    if (["succeeded", "processing", "requires_action"].includes(intent.status)) {
      // Sync your local ledger to match reality so the DB stays accurate
      await supabaseAdmin
        .from("stripe_payments")
        .update({ status: intent.status })
        .eq("stripe_payment_intent_id", stripe_payment_intent_id);

      return new Response(JSON.stringify({
        status: "error",
        details: "Cannot change payment method: Your card payment is already processing or completed.",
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
    // 5. Update the Database records to clear the path for your SQL function
    // Update the payment ledger entry to 'canceled'
    const { error: ledgerUpdateError } = await supabaseAdmin
      .from("stripe_payments")
      .update({ status: "canceled" })
      .eq("stripe_payment_intent_id", stripe_payment_intent_id);

    if (ledgerUpdateError) {
      return new Response(JSON.stringify({
        status: "error",
        details: `Ledger modification failure: ${ledgerUpdateError.message}`,
        reasonPhrase: "Failed to update ledger"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 });
    }

    // Update the order itself to 'failed' to fulfill your SQL function's check
    const { error: orderUpdateError } = await supabaseAdmin
      .from("orders")
      .update({ 
        payment_status: "failed", // Sets v_current_payment_status = 'failed'
        updated_at: new Date().toISOString()
      })
      .eq("id", order_id)
      .eq("user_id", user.id);

    if (orderUpdateError) {
      return new Response(JSON.stringify({
        status: "error",
        details: `Order status mutation failure: ${orderUpdateError.message}`,
        reasonPhrase: "Failed to update order payment status"
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 });
    }


    return new Response(JSON.stringify({ 
      success: true, 
      message: "Card payment track safely voided. You can now select a different payment strategy." 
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