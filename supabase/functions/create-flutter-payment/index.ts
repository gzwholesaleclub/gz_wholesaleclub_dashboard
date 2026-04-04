import Stripe from "npm:stripe";
import { createClient } from "jsr:@supabase/supabase-js@2";

// ---------------- ENV CONFIG ----------------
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
    // 1. Auth: Verify user JWT
    const authHeader = req.headers.get("Authorization");
    const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) throw new Error("Unauthorized");

    // 2. Parse Request (Using 'let' for ID normalization)
    let { type, recordId } = await req.json();
    if (!type || !recordId) throw new Error("Type and recordId are required");
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // 3. Fetch Profile
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("full_name, email, stripe_customer_id, membership_id")
      .eq("id", user.id)
      .single();

    let amount = 0;
    let description = "";
    let metadata = { supabase_user_id: user.id, payment_type: type };

    // 4. BUSINESS LOGIC & ID NORMALIZATION 🛡️
    if (type === "order") {
      const { data: order, error: orderError } = await supabaseAdmin
        .from("orders")
        .select("total_amount, order_number, online_payment_status, payment_method")
        .eq("id", recordId)
        .eq("user_id", user.id)
        .single();

      if (orderError || !order) throw new Error("Order not found or unauthorized");
      if (order.payment_method !== "card") throw new Error("Invalid payment method");
      if (order.online_payment_status === "success") throw new Error("Already paid");

      amount = Number(order.total_amount);
      description = `Order #${order.order_number}`;
      metadata["order_number"] = order.order_number;

    } else if (type === "membership") {
      if (recordId !== user.id) throw new Error("Unauthorized membership request");

      const { data: membership, error: memError } = await supabaseAdmin
        .from("membership_payments")
        .select("id, amount, status")
        .eq("user_id", user.id)
        .single();

      if (memError || !membership) throw new Error("Membership record not found");
      if (membership.status === "success") throw new Error("Membership already active");

      // 🔥 NORMALIZE: recordId now becomes the Membership Payment UUID
      recordId = membership.id; 
      amount = Number(membership.amount);
      description = `Membership Activation: ${profile.membership_id}`;
    }

    metadata["reference_id"] = recordId;

    // --- 🛡️ STEP 5: REUSE, REPAIR & CLEANUP LOGIC ---
    let paymentIntent;
    let ledgerId;

    const foreignKeyCol = type === "order" ? "order_id" : "membership_payments_id";
    const { data: existingLedger } = await supabaseAdmin
      .from("stripe_payments")
      .select("id, stripe_payment_intent_id, status")
      .eq(foreignKeyCol, recordId)
      .eq("status", "initiated")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existingLedger) {
      try {
        const intent = await stripe.paymentIntents.retrieve(existingLedger.stripe_payment_intent_id);
        
        // CASE A: Intent is still payable -> REUSE & REPAIR ♻️
        if (['requires_payment_method', 'requires_confirmation'].includes(intent.status)) {
          paymentIntent = intent;
          ledgerId = existingLedger.id;
          
          const targetTable = type === "order" ? "orders" : "membership_payments";
          await supabaseAdmin.from(targetTable).update({ payment_id: ledgerId }).eq("id", recordId);
        } 
        // CASE B: Intent is in-flight or done -> STOP ✋
        else if (['succeeded', 'processing', 'requires_action'].includes(intent.status)) {
          await supabaseAdmin.from("stripe_payments").update({ status: intent.status }).eq("id", existingLedger.id);
          throw new Error("Payment is already completed or processing.");
        } 
        // CASE C: Intent is dead (canceled/expired) -> CLEANUP 🧹
        else {
          await supabaseAdmin.from("stripe_payments").update({ status: intent.status }).eq("id", existingLedger.id);
          // By not setting paymentIntent, we fall through to Step 6 (Create New)
        }
      } catch (e) {
        console.error("Cleanup/Reuse check failed. Proceeding with fresh intent.");
      }
    }

    // --- 5b. Stripe Customer & Ephemeral Key ---
    let stripeCustomerId = profile.stripe_customer_id;
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: profile.email,
        name: profile.full_name,
        metadata: { supabase_id: user.id },
      });
      stripeCustomerId = customer.id;
      await supabaseAdmin.from("profiles").update({ stripe_customer_id: stripeCustomerId }).eq("id", user.id);
    }
    const ephemeralKey = await stripe.ephemeralKeys.create({ customer: stripeCustomerId }, { apiVersion: "2024-06-20" });

    // --- 💳 STEP 6: CREATE NEW INTENT (Only if no reuse) ---
    if (!paymentIntent) {
      paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: "cad",
        customer: stripeCustomerId,
        description: description,
        metadata: metadata,
        automatic_payment_methods: { enabled: true },
      }, {
        // 🛡️ We add a timestamp to the key for retries after a 'canceled' intent
        idempotencyKey: `${type}_${recordId}_${Date.now()}` 
      });

      // --- STEP 7: SAVE NEW LEDGER & LINK ---
      try {
        const { data: ledgerEntry } = await supabaseAdmin
          .from("stripe_payments")
          .insert({
            user_id: user.id,
            stripe_payment_intent_id: paymentIntent.id,
            amount: amount,
            currency: "cad",
            metadata: metadata,
            payment_type: type,
            status: "initiated",
            order_id: type === "order" ? recordId : null,
            membership_payments_id: type === "membership" ? recordId : null,
          })
          .select("id")
          .single();

        ledgerId = ledgerEntry.id;

        const targetTable = type === "order" ? "orders" : "membership_payments";
        await supabaseAdmin.from(targetTable).update({ payment_id: ledgerId }).eq("id", recordId);

      } catch (dbError) {
        console.error("🚨 Ledger/Linkage failed:", dbError);
        // We throw here so the next user retry triggers the REPAIR logic in Step 5
        throw new Error("Database synchronization failed. Please try again.");
      }
    }

    // 8. Return to Flutter
    return new Response(JSON.stringify({
      paymentIntent: paymentIntent.client_secret,
      ephemeralKey: ephemeralKey.secret,
      customer: stripeCustomerId
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 });

  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});