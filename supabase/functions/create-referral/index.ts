import { serve } from "https://deno.land/std/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  try {
    const { referrer_id, referee_id } = await req.json();

    if (!referrer_id || !referee_id || referrer_id === referee_id) {
      return new Response(
        JSON.stringify({ error: "Invalid referral data" }),
        { status: 400 }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // prevent duplicate referral
    const { data: existing } = await supabase
      .from("referrals")
      .select("id")
      .eq("referee_id", referee_id)
      .maybeSingle();

    if (!existing) {
      await supabase.from("referrals").insert({
        referrer_id,
        referee_id,
        status: "pending",
        bonus_points_awarded: 500,
        referee_bonus_points_awarded: 200,
      });
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200 }
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ error: "Server error" }),
      { status: 500 }
    );
  }
});
