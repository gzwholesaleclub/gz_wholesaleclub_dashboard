import { serve } from "https://deno.land/std@0.177.0/http/server.ts"

serve(async (req) => {
  try {
    const payload = await req.json()
    const record = payload.record
    
    if (!record) {
      return new Response("No record found", { status: 400 })
    }

    // --- 1. SET UP CREDENTIALS ---
    // User App (Existing)
    const USER_APP_ID = Deno.env.get('ONESIGNAL_APP_ID')
    const USER_REST_KEY = Deno.env.get('ONESIGNAL_REST_API_KEY')
    const USER_CHANNEL_ID = Deno.env.get('USER_CHANNEL_ID') // Added this
    
    // Agent App (New)
    const AGENT_APP_ID = Deno.env.get('ONESIGNAL_AGENT_APP_ID')
    const AGENT_REST_KEY = Deno.env.get('ONESIGNAL_AGENT_REST_API_KEY')
    const AGENT_CHANNEL_ID = Deno.env.get('AGENT_CHANNEL_ID') // Added this
    const AGENT_ALERT_CHANNEL_ID= Deno.env.get('AGENT_ALERT_CHANNEL_ID')

    // --- 2. TIME DETECTION (9 AM - 7 PM) ⏳ ---
    // Target timezone (e.g., 'Asia/Kolkata' or user regional timezone context)
    const TIME_ZONE = 'Asia/Kolkata'; 
    // const TIME_ZONE = 'America/Toronto'; 
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: TIME_ZONE,
      hour: 'numeric',
      hour12: false
    });
    
    const currentHour = parseInt(formatter.format(new Date()), 10);
    const isWorkingHours = currentHour >= 9 && currentHour < 19; // True if 09:00 to 16:59

    // --- 2. ROUTING LOGIC ---
    // Define which events belong to the Agent
    const agentEvents = [
      'new_order_for_agent',
      'alternative_accepted',
      'alternative_rejected',
      'order_cash_at_pickup',
      'order_payment_success'
    ];

    const isAgentNotification = agentEvents.includes(record.event);

    // Pick the right ID and Key based on the event
    const FINAL_APP_ID = isAgentNotification ? AGENT_APP_ID : USER_APP_ID;
    const FINAL_REST_KEY = isAgentNotification ? AGENT_REST_KEY : USER_REST_KEY;
    const FINAL_CHANNEL_ID = isAgentNotification ? AGENT_CHANNEL_ID : USER_CHANNEL_ID;

    // --- 3. CONFIGURATION MAPS ---
    const titleMap: Record<string, string> = {
      'new_order_for_agent':    '🛒 New Order Assigned',
      'order_confirmed':        '✅ Order Confirmed',
      'order_placed':           '📦 Order Placed',
      'order_completed':        '✨ Order Completed',
      'order_cancelled':        '❌ Order Cancelled',
      'order_rejected':         '🚫 Order Rejected',
      'order_ready_for_pickup': '🛍️ Ready for Pickup', 
      'order_out_for_delivery': 'Your order is on the way',
      'order_payment_success':  '💳 Payment Successful', 
      'order_cash_at_pickup':   '💵 Collect Cash at Counter',
      'alternative_suggested':  '🔄 Product Suggestion',
      'alternative_accepted':   '✅ Suggestion Accepted',
      'alternative_rejected':   '✖️ Suggestion Declined',
      'points_earned':          '💰 Points Added!',
      'referral_joined':        '🤝 Friend Joined',
      'referral_completed':     '🎁 Referral Reward!',
      'weekly_prepay_points':   '📅 Weekly Points Added',
      'prepay_joined':          '🎉 Welcome to Prepay',
      'prepay_cancelled':       '📉 Plan Cancelled',
      'prepay_end_options':     '⏳ Plan Ending Soon',
      'admin_announcement':     '📢 Announcement',
      'default':                '🔔 Notification'
    };

    const orderAlert = {
      id: FINAL_CHANNEL_ID, // Dynamically use the correct channel ID
      channel: "orders_channel",
      sound: "falling_alert.wav"
    };

    const agentAlert = {
      id: AGENT_ALERT_CHANNEL_ID, // Dynamically use the correct channel ID
      channel: "alert_agent",
      sound: "alert_approval.wav"
    };

    const soundMap = {
      'new_order_for_agent': agentAlert,
      'order_payment_success':agentAlert,
      'order_cash_at_pickup':agentAlert,
      'order_confirmed':     orderAlert,
      'alternative_accepted':orderAlert,
      'alternative_rejected':orderAlert,
      'order_ready_for_pickup':orderAlert,
      'order_out_for_delivery':orderAlert
    };

    const eventConfig = soundMap[record.event];
    const displayTitle = titleMap[record.event] || titleMap.default;

// --- 5. DYNAMIC SOUND & CHANNEL RESOLUTION ---
    let soundPayload = {};

    // 1. If it's a new order for an agent, strictly enforce the 9 AM - 7 PM time window
    if (record.event === 'new_order_for_agent' || record.event === 'order_payment_success' || record.event === 'order_cash_at_pickup') {
      if (isWorkingHours && eventConfig) {
        soundPayload = {
          android_channel_id: eventConfig.id,
          android_sound: eventConfig.sound.split('.')[0],
          ios_sound: eventConfig.sound // Keep iOS on native default sound as requested
        };
      } else {
        // Outside working hours: Agent alerts drop to standard system defaults
        soundPayload = {
          ios_sound: "default"
        };
      }
    } 
    // 2. For ALL other mapped events (order_confirmed, alternative_accepted, etc.), ALWAYS use custom channels
    else if (eventConfig) {
      soundPayload = {
        android_channel_id: eventConfig.id,
        android_sound: eventConfig.sound.split('.')[0],
        ios_sound: eventConfig.sound // Keep iOS on native default sound all the time
      };
    } 
    // 3. Fallback for events with no custom sound configuration
    else {
      soundPayload = {
        ios_sound: "default"
      };
    }

    // --- 4. CONSTRUCT NOTIFICATION ---
    const notificationBody = {
      app_id: FINAL_APP_ID,
      ...(record.user_id 
          ? { include_external_user_ids: [record.user_id] } 
          : { included_segments: ["Total Subscriptions"] }
      ),
      contents: { "en": record.message }, 
      headings: { "en": displayTitle }, 
      ...soundPayload,
      data: {
        "type": record.order_id ? "order" : record.event,
        "order_id": record.order_id,
        "target": isAgentNotification ? "agent_app" : "user_app"
      },
    }

    // --- 5. SEND TO ONESIGNAL ---
    const response = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Authorization": `Basic ${FINAL_REST_KEY}`,
      },
      body: JSON.stringify(notificationBody),
    })

    const result = await response.json()
    return new Response(JSON.stringify(result), { 
      headers: { "Content-Type": "application/json" },
      status: 200 
    })

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 })
  }
})