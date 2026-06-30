import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // 1. Added full_name to destructuring
    const { email, password, location_id, full_name } = await req.json();

    if (!email || !password || !location_id || !full_name) {
      return new Response(
        JSON.stringify({ error: "email, password, location_id, and full_name are required" }),
        { status: 400, headers: corsHeaders }
      );
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: corsHeaders,
      });
    }

    const accessToken = authHeader.replace("Bearer ", "");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;

    // User-scoped client for Admin validation
    const supabaseUser = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
    );

    const { data: { user }, error: userErr } = await supabaseUser.auth.getUser();
    if (userErr || !user) throw new Error("Invalid token");

    const { data: profile, error: roleErr } = await supabaseUser
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (roleErr || profile?.role !== "admin") {
      return new Response(JSON.stringify({ error: "Forbidden: Admin access required" }), {
        status: 403,
        headers: corsHeaders,
      });
    }
    
    // 2. Service-role client for privileged operations
    const supabaseAdmin = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Create Auth User
    const { data: authUser, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: false,
      user_metadata: { full_name } // Useful to have this in Auth metadata too
    });

    if (createErr) throw createErr;
    


    const newUserId = authUser.user.id;

    // 3. Update Profiles Table
    // We update the existing profile row (likely created by your handle_new_user trigger)
    const { error: updateProfileErr } = await supabaseAdmin
      .from("profiles")
      .update({ 
        full_name: full_name,
        email: email 
      })
      .eq("id", newUserId);

    if (updateProfileErr) throw updateProfileErr;

    // 4. Promote to Agent via RPC
    const { error: promoteErr } = await supabaseAdmin.rpc("promote_user_to_agent", {
      p_user_id: newUserId,
      p_location_id: location_id,
    });

    if (promoteErr) throw promoteErr;
    console.error(promoteErr)

    return new Response(
      JSON.stringify({ success: true, agent_id: newUserId }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
});