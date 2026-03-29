// --- 3. EDGE CASE: RE-USE EXISTING INTENT ---
let paymentIntent;
const { data: existingLedger } = await supabaseAdmin
  .from("stripe_payments")
  .select("stripe_payment_intent_id, id")
  .eq(type === "order" ? "order_id" : "membership_payments_id", finalRecordId || recordId)
  .eq("status", "initiated")
  .order("created_at", { ascending: false })
  .limit(1)
  .maybeSingle();

if (existingLedger) {
  try {
    // Check Stripe for the actual current status
    const existingIntent = await stripe.paymentIntents.retrieve(existingLedger.stripe_payment_intent_id);

    // If it's still "open" and waiting for payment, RE-USE IT ♻️
    if (existingIntent.status === 'requires_payment_method' || existingIntent.status === 'requires_confirmation') {
      paymentIntent = existingIntent;
      console.log("♻️ Re-using existing Stripe Intent:", paymentIntent.id);
      
      // Update the business table just in case the link was broken
      const targetTable = type === "order" ? "orders" : "membership_payments";
      await supabaseAdmin
        .from(targetTable)
        .update({ payment_id: existingLedger.id })
        .eq("id", finalRecordId || recordId);
    }
  } catch (e) {
    console.error("Old intent found but could not be retrieved from Stripe, creating new one.");
  }
}

// --- 6. CREATE NEW INTENT (Only if we didn't re-use one) ---
if (!paymentIntent) {
  paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency: "cad",
    customer: stripeCustomerId,
    description: description,
    metadata: metadata,
    automatic_payment_methods: { enabled: true },
  }, {
    idempotencyKey: `${type}_${finalRecordId || recordId}_${Date.now()}` 
  });
  
  // Proceed to Step 7 (Save new Ledger Entry) ...
} else {
  // If we re-used an intent, we skip Step 7 & 8 because they already exist!
}