import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
serve(async (req)=>{
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders
    });
  }
  try {
    const { agent_id, new_password } = await req.json();
    if (!agent_id || !new_password) {
      return new Response(JSON.stringify({
        error: "agent_id and new_password are required"
      }), {
        status: 400,
        headers: corsHeaders
      });
    }
    const authHeader = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    // 1. Verify Caller is Admin
    const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: authHeader
        }
      }
    });
    const { data: { user }, error: userErr } = await supabaseUser.auth.getUser();
    if (userErr || !user) throw new Error("Unauthorized");
    const { data: profile } = await supabaseUser.from("profiles").select("role").eq("id", user.id).single();
    if (profile?.role !== "admin") {
      return new Response(JSON.stringify({
        error: "Forbidden: Admin access required"
      }), {
        status: 403,
        headers: corsHeaders
      });
    }
    // 2. Perform Password Reset using Admin API
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    const { data, error: resetErr } = await supabaseAdmin.auth.admin.updateUserById(agent_id, {
      password: new_password
    });
    if (resetErr) throw resetErr;
    return new Response(JSON.stringify({
      success: true,
      message: "Password updated successfully"
    }), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json"
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({
      error: err.message
    }), {
      status: 500,
      headers: corsHeaders
    });
  }
});
