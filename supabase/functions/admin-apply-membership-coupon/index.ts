import Stripe from "npm:stripe";
import { createClient } from "jsr:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2024-06-20" });


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const respond = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    // 1. Only admins may call this
    const supabaseUser = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) return respond({ error: "Unauthorized" }, 401);

    const { data: isAdmin, error: roleError } = await supabaseUser.rpc("is_admin");
    if (roleError || !isAdmin) return respond({ error: "Forbidden" }, 403);

    const { user_id, coupon_code } = await req.json();
    const code = typeof coupon_code === "string" ? coupon_code.trim() : "";
    if (!user_id || !code) return respond({ error: "Customer and coupon code are required." }, 400);

    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // 2. Check eligibility and coupon BEFORE touching Stripe, so a typo
    //    does not cancel the customer's pending payment
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("role, is_registered, membership_status")
      .eq("id", user_id)
      .maybeSingle();
    if (profileError) throw profileError;
    if (!profile || profile.role !== "customer") return respond({ error: "Customer not found." }, 404);
    if (!profile.is_registered) return respond({ error: "Customer has not completed registration." }, 400);
    if (profile.membership_status === "active") return respond({ error: "Membership is already active." }, 409);

    const { data: coupon, error: couponError } = await supabaseAdmin
      .from("membership_coupon")
      .select("promo_code, promo_is_active, promo_current_usage, promo_max_usage")
      .eq("id", 1)
      .maybeSingle();
    if (couponError) throw couponError;
    if (
      !coupon ||
      coupon.promo_code !== code ||
      !coupon.promo_is_active ||
      coupon.promo_current_usage >= coupon.promo_max_usage
    ) {
      return respond({ error: "Invalid coupon code or promotion limit reached." }, 400);
    }

    // 3. Cancel any membership payment intent the customer could still pay.
    //    A 'failed' attempt is included: Stripe allows it to be retried.
    const { data: ledger, error: ledgerError } = await supabaseAdmin
      .from("stripe_payments")
      .select("id, stripe_payment_intent_id")
      .eq("user_id", user_id)
      .eq("payment_type", "membership")
      .in("status", ["initiated", "processing", "requires_action", "failed"])
      .not("stripe_payment_intent_id", "is", null);
    if (ledgerError) throw ledgerError;

    // Check every intent first, so nothing is cancelled if one is already paid
    const open: { id: string; intentId: string; alreadyCanceled: boolean }[] = [];
    for (const row of ledger ?? []) {
      const intent = await stripe.paymentIntents.retrieve(row.stripe_payment_intent_id);
      if (["succeeded", "processing", "requires_capture"].includes(intent.status)) {
        return respond({
          error: "This customer has a card payment that is processing or completed. Check it in Stripe before applying a coupon.",
        }, 409);
      }
      open.push({ id: row.id, intentId: intent.id, alreadyCanceled: intent.status === "canceled" });
    }

    for (const item of open) {
      if (!item.alreadyCanceled) await stripe.paymentIntents.cancel(item.intentId);
      const { error } = await supabaseAdmin
        .from("stripe_payments")
        .update({ status: "canceled" })
        .eq("id", item.id);
      if (error) throw error;
    }

    // 4. Apply the coupon and activate in one transaction
    const { error: rpcError } = await supabaseAdmin.rpc("admin_apply_membership_coupon", {
      p_user_id: user_id,
      p_coupon_code: code,
    });
    if (rpcError) return respond({ error: rpcError.message }, 400);

    console.log(`Admin ${user.id} applied the membership coupon for ${user_id}`);
    return respond({ success: true });
  } catch (err) {
    console.error(err);
    return respond({ error: err instanceof Error ? err.message : "Unexpected error" }, 500);
  }
});
