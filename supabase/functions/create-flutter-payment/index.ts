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
      // 1. Fetch Profile & current location fee
      const { data: prof, error: profError } = await supabaseAdmin
        .from("profiles")
        .select(`
          membership_status, 
          membership_id, 
          default_pickup_location_id
        `)
        .eq("id", user.id)
        .single();

      if (profError || !prof) throw new Error("Profile not found");
      
      // 🆕 Fetch fee from the global config table instead of the location
      const { data: config, error: configError } = await supabaseAdmin
        .from("membership_config")
        .select("membership_fee")
        .eq("id", 1)
        .single();

      if (configError || !config) {
        throw new Error("Membership fee configuration not found.");
      }
      
      const currentFee = config.membership_fee; // Registration fee from global config

      let membershipRecord;

      // 2. CHECK FOR EXISTING INITIATED RECORD 🔍
      // This prevents creating duplicate rows if the user retries a payment
      const { data: existing, error: fetchError } = await supabaseAdmin
        .from("membership_payments")
        .select("id, amount, status")
        .eq("user_id", user.id)
        .eq("status", "initiated")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existing) {
        // We found an existing unpaid bill. Use it!
        membershipRecord = existing;
        
        // Optional: Update the amount in case the location fee changed since last click
        if (Number(existing.amount) !== Number(currentFee)) {
          await supabaseAdmin
            .from("membership_payments")
            .update({ amount: currentFee })
            .eq("id", existing.id);
          membershipRecord.amount = currentFee;
        }
      } 
      // 3. CREATE NEW IF EXPIRED AND NO EXISTING RECORD
      else if (prof.membership_status === 'expired') {
        const { data: newRow, error: createError } = await supabaseAdmin
          .from("membership_payments")
          .insert({
            user_id: user.id,
            amount: currentFee,
            status: "initiated",
            is_renewal: true
          })
          .select("id, amount")
          .single();

        if (createError) throw new Error("Failed to create renewal: " + createError.message);
        membershipRecord = newRow;
      } 
      // 4. FAILSAFE FOR PENDING USERS
      else if (prof.membership_status === 'pending_payment') {
         // This should have been caught by the 'existing' check above (created by register_customer)
         // If for some reason it wasn't, we throw an error rather than creating a duplicate
         throw new Error("Initial registration record missing. Please contact support.");
      } else {
        throw new Error("Membership is already active.");
      }

      // 5. Finalize for Stripe
      recordId = membershipRecord.id; 
      amount = Number(membershipRecord.amount);
      const isRenewal = prof.membership_status !== 'pending_payment';
      
      metadata["is_renewal"] = isRenewal.toString();
      metadata["membership_id"] = prof.membership_id;
      description = isRenewal ? `Renewal: ${prof.membership_id}` : `Activation: ${prof.membership_id}`;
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