import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { user_id, action } = await req.json();

    if (!user_id || !["block", "unblock"].includes(action)) {
      return new Response(
        JSON.stringify({ error: "user_id and action required" }),
        { status: 400, headers: corsHeaders }
      );
    }

    /* -------------------------------
       1️⃣ Extract token
    --------------------------------*/
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: corsHeaders,
      });
    }

    const accessToken = authHeader.replace("Bearer ", "");

    /* -------------------------------
       2️⃣ User-scoped client (ADMIN CHECK)
    --------------------------------*/
    const supabaseUser = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      {
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      }
    );

    const { data: userData, error: userErr } =
      await supabaseUser.auth.getUser();

    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: corsHeaders,
      });
    }

    // Admin check (matches your schema)
    const { data: profile, error: roleErr } = await supabaseUser
      .from("profiles")
      .select("role")
      .eq("id", userData.user.id)
      .single();

    if (roleErr || profile.role !== "admin") {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: corsHeaders,
      });
    }

    /* -------------------------------
       3️⃣ Service-role client (PRIVILEGED)
    --------------------------------*/
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const isBlock = action === "block";
    const HUNDRED_YEARS = 876600;

    // Ban / unban auth user
    await supabaseAdmin.auth.admin.updateUserById(user_id, {
      ban_duration: isBlock ? `${HUNDRED_YEARS}h` : "none",
    });

    // Update profile flag (optional but recommended)
    await supabaseAdmin
      .from("profiles")
      .update({ blocked: isBlock })
      .eq("id", user_id);

    return new Response(
      JSON.stringify({
        success: true,
        user_id,
        action,
        message: `User ${isBlock ? "blocked" : "unblocked"} successfully`,
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err: any) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
});
