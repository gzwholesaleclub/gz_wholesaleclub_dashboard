import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
serve(async (req)=>{
  try {
    const payload = await req.json();
    console.log("Webhook received payload:", payload);
    const record = payload.record;
    // 1. Validation - Ensure the user_id exists in the incoming record
    if (!record) {
      console.error("Payload missing record");
      return new Response("No user_id found", {
        status: 400
      });
    }
    const ONESIGNAL_APP_ID = Deno.env.get('ONESIGNAL_APP_ID');
    const ONESIGNAL_REST_API_KEY = Deno.env.get('ONESIGNAL_REST_API_KEY');
    const titleMap = {
      // Order Lifecycle
      'new_order_for_agent': '🛒 New Order Assigned',
      'order_confirmed': '✅ Order Confirmed',
      'order_placed': '📦 Order Placed',
      'order_completed': '✨ Order Completed',
      'order_cancelled': '❌ Order Cancelled',
      'order_rejected': '🚫 Order Rejected',
      'alternative_suggested': '🔄 Product Suggestion',
      'alternative_accepted': '✅ Suggestion Accepted',
      'alternative_rejected': '✖️ Suggestion Declined',
      // Points & Rewards
      'points_earned': '💰 Points Added!',
      'referral_joined': '🤝 Friend Joined',
      'referral_completed': '🎁 Referral Reward!',
      // Prepay Plans
      'weekly_prepay_points': '📅 Weekly Points Added',
      'prepay_joined': '🎉 Welcome to Prepay',
      'prepay_cancelled': '📉 Plan Cancelled',
      'prepay_end_options': '⏳ Plan Ending Soon',
      // Admin
      'admin_announcement': '📢 Announcement',
      // Fallback
      'default': '🔔 Notification'
    };
    // 1️⃣ Define your special configurations
    const orderAlert = {
      id: '7003212e-1aff-460c-ba27-466b90b6087c',
      channel: "orders_channel",
      sound: "falling_alert.wav"
    };
    // 2️⃣ The Map (Only for special cases)
    const soundMap = {
      'new_order_for_agent': orderAlert,
      'order_confirmed': orderAlert,
      'alternative_accepted': orderAlert,
      'alternative_rejected': orderAlert
    };
    // 3️⃣ Lookup the event
    const eventConfig = soundMap[record.event];
    // 🆕 Get the clean title from our new map
    const displayTitle = titleMap[record.event] || titleMap.default;
    // 2. Mapping your specific table columns to OneSignal fields
    const notificationBody = {
      app_id: ONESIGNAL_APP_ID,
      // Matches the user_id from your payload
      // 👇 The condition using ?
      ...record.user_id ? {
        include_external_user_ids: [
          record.user_id
        ]
      } : {
        included_segments: [
          "Total Subscriptions"
        ]
      },
      // Mapping 'message' from your table to OneSignal 'contents'
      contents: {
        "en": record.message
      },
      // Mapping 'event' from your table to OneSignal 'headings' (optional)
      headings: {
        "en": displayTitle
      },
      // 🔔 Conditional Ringtone: Only added if eventConfig exists
      ...eventConfig && {
        android_channel_id: eventConfig.id,
        ios_sound: eventConfig.sound,
        android_sound: eventConfig.sound.split('.')[0]
      },
      data: {
        "type": record.order_id ? "order" : record.event,
        "order_id": record.order_id
      }
    };
    // 3. Send request to OneSignal
    const response = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Authorization": `Basic ${ONESIGNAL_REST_API_KEY}`
      },
      body: JSON.stringify(notificationBody)
    });
    const result = await response.json();
    console.log("OneSignal result:", result);
    return new Response(JSON.stringify(result), {
      headers: {
        "Content-Type": "application/json"
      },
      status: 200
    });
  } catch (err) {
    console.error("Function Error:", err.message);
    return new Response(JSON.stringify({
      error: err.message
    }), {
      status: 500
    });
  }
});
