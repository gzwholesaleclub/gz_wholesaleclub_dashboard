import { serve } from "https://deno.land/std/http/server.ts";
// Access the environment variable
const SMS_API_KEY = Deno.env.get("SMS_API_KEY");
serve(async (req)=>{
  try {
    const payload = await req.json();
    console.log("HOOK PAYLOAD:", payload);
    // Get phone and OTP from Supabase hook payload
    const phone = payload.sms?.phone || payload.user?.phone;
    const otp = payload.sms?.otp;
    if (!phone || !otp) {
      console.error("Missing phone or otp");
      return jsonResponse({
        error: "Missing data"
      }, 400);
    }
    // Sanitize phone number (digits only)
    const formattedPhone = phone.replace(/\D/g, "");
    const smsText = `Your OTP to login gzwholesaleclub is ${otp}. Please do not share this OTP. Powered by Cynbus`;
    // Construct URL using the environment variable
    const url = new URL("https://2factor.in/API/R1/");
    url.searchParams.set("module", "TRANS_SMS");
    url.searchParams.set("apikey", SMS_API_KEY || "");
    url.searchParams.set("to", formattedPhone);
    url.searchParams.set("from", "OTPQIK");
    url.searchParams.set("msg", smsText);
    const res = await fetch(url.toString());
    const resultText = await res.text();
    console.log("2Factor response:", resultText);
    return jsonResponse({
      success: true,
      provider_response: resultText
    });
  } catch (err) {
    console.error("Hook error:", err.message);
    return jsonResponse({
      success: false,
      error: err.message
    }, 500);
  }
});
// Helper function with flexible body and status
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json"
    }
  });
}
