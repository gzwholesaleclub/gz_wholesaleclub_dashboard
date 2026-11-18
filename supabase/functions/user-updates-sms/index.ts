import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import twilio from "npm:twilio"

const ALLOWED_EVENTS = ['order_confirmed','alternative_suggested', 'order_ready_for_pickup', 'order_out_for_delivery'];

serve(async (req) => {
  try {
    const payload = await req.json()
    const record = payload.record
    
    if (!record || !ALLOWED_EVENTS.includes(record.event)) {
      console.log(`ℹ️ SMS Skipped: Event '${record?.event || 'unknown'}' not in allowed list.`);
      return new Response(JSON.stringify({ skipped: true }), { status: 200 })
    }

    console.log(`🚀 Processing SMS for event: ${record.event} (User ID: ${record.user_id})`);

    // 1. Initialize Supabase Client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // 2. Fetch raw phone number string from public.profiles
    let rawPhone = null;
    if (record.user_id) {
      const { data: profile, error: profileError } = await supabaseClient
        .from('profiles')
        .select('phone')
        .eq('id', record.user_id)
        .single();

      if (profileError) {
        console.error(`❌ Failed to fetch user profile phone: ${profileError.message}`);
      } else {
        rawPhone = profile?.phone;
      }
    }

    if (!rawPhone) {
      console.error(`❌ Drop Execution: No phone number found inside database profile for user_id: ${record.user_id}`);
      return new Response(JSON.stringify({ error: "Missing required parameter phone" }), { status: 400 })
    }

    // 🛠️ DATA SANITIZATION: Force E.164 Global Compliance
    let cleanPhone = rawPhone.trim().replace(/[\s-()]/g, "");
    
    // Natively inject the required plus sign prefix if it's missing (e.g., 919995338872 -> +919995338872)
    if (!cleanPhone.startsWith("+")) {
      cleanPhone = `+${cleanPhone}`;
    }

    // 🛠️ MESSAGE CUSTOMIZATION
    let finalMessage = record.message || "";

    // Inject in-app payment message for order confirmation
    if (record.event === 'order_confirmed') {
      finalMessage += "\n\nYou can now complete your payment directly within the app before picking it up.";
    }

    // Specific location timings injection for pickup event
    if (record.event === 'order_ready_for_pickup') {
      finalMessage += "\n\nPick up times:\nGZ Mississauga: Monday to Friday 10:00 AM to 4:30 PM\nAll other locations: Monday to Sunday 11:00 AM to 8:00 PM";
    }

    // Global footer appended to all valid messages
    finalMessage += "\n\nPowered by GZ CLUB";

    // 3. Initialize Twilio Client
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID')
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN')
    const serviceSid = Deno.env.get('TWILIO_MESSAGING_SERVICE_SID')

    const client = (twilio as any)(accountSid, authToken, { lazyLoading: true })

    console.log(`📲 Dispatching SMS to sanitized E.164 number line: ${cleanPhone}`);

    // 4. Send the SMS payload safely
    const response = await client.messages.create({
      body: finalMessage,
      messagingServiceSid: serviceSid,
      to: cleanPhone
    })

    console.log(`✅ Twilio Delivery Success! Message SID: ${response.sid}`);
    return new Response(JSON.stringify({ success: true, sid: response.sid }), { status: 200 })

  } catch (err) {
    console.error(`❌ Twilio Execution Failed: ${err.message}`);
    return new Response(JSON.stringify({ error: "Twilio Execution Failed", message: err.message }), { status: 500 })
  }
})