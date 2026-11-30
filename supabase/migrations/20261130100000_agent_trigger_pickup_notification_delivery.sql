-- Delivery support, part 6: agent_trigger_pickup_notification handles delivery orders.
--
-- Spec: "Delivery orders: backend changes for the out_for_delivery status".
--
-- Step 1 of the spec is already in place from earlier migrations:
--   * 20261118100000_delivery_enums.sql  adds order_status 'out_for_delivery'
--     and notification_event 'order_out_for_delivery'.
--   * 20261118100100_delivery_zones.sql  lets agent_update_order_status complete
--     an order from out_for_delivery (ready_to_pickup -> completed is unchanged).
--   * get_agent_orders / get_user_orders filter on o.status = p_status, so
--     p_status = 'out_for_delivery' works with no change. The two detail RPCs do
--     not filter by status, so they return out_for_delivery orders normally.
--
-- This migration is Step 2. It REPLACES one function: same name, same single
-- parameter, same return shape, same permission checks and payment checks.
--
--   Pickup (or NULL fulfillment_type): exactly as before. confirmed_by_agent ->
--     ready_to_pickup, same notification, same accepted statuses.
--   Delivery: confirmed_by_agent (or ready_to_pickup) -> out_for_delivery and
--     notify the customer with event order_out_for_delivery and message
--     "Order #{order_number} is on its way to you."
--   Delivery already out_for_delivery: status is kept (never moved back to
--     ready_to_pickup); the notification is re-sent, like the pickup re-send.
--
-- The push title "Your order is on the way" comes from the notify-user edge
-- function (titleMap), changed in the same commit. Deploy that function too.
--
-- NOTE: this is written from the copy of the function in supabase/schema.sql.
-- Before applying, compare it with the live definition
-- (select pg_get_functiondef('public.agent_trigger_pickup_notification(uuid)'::regprocedure))
-- in case production has changes that are not in the repo.

CREATE OR REPLACE FUNCTION "public"."agent_trigger_pickup_notification"("p_order_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_agent_id uuid := auth.uid();
  v_agent_location_id uuid;
  v_customer_id uuid;
  v_order_number text;
  v_current_status public.order_status;
  v_payment_method public.payment_method;
  v_payment_status public.payment_status;
  v_fulfillment public.fulfillment_type;
  v_is_delivery boolean;
BEGIN
  -- 1. Authentication Check
  IF v_agent_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING HINT = 'User must be logged in.';
  END IF;

  -- 2. Block Check
  PERFORM assert_not_blocked();

  -- 3. Security & Role Verification: Fetch Agent's Pickup Location Bounds
  SELECT assigned_location_id INTO v_agent_location_id
  FROM public.profiles
  WHERE id = v_agent_id AND role = 'agent';

  IF v_agent_location_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: This operation is restricted strictly to assigned branch fulfillment agents.';
  END IF;

  -- 4. Load and lock the order (must belong to the agent's location)
  SELECT user_id, order_number, status, payment_method, payment_status, fulfillment_type
  INTO v_customer_id, v_order_number, v_current_status, v_payment_method, v_payment_status, v_fulfillment
  FROM public.orders
  WHERE id = p_order_id AND pickup_location_id = v_agent_location_id
  FOR UPDATE;

  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'Access Denied: Inbound invoice mapping not found or order tracking belongs to another location footprint.';
  END IF;

  -- NULL fulfillment_type is treated as pickup.
  v_is_delivery := (v_fulfillment IS NOT DISTINCT FROM 'delivery'::public.fulfillment_type);

  -- 5. Status validation
  --    Pickup:   confirmed_by_agent or ready_to_pickup (unchanged).
  --    Delivery: additionally out_for_delivery (re-send, status kept).
  IF v_is_delivery THEN
    IF v_current_status NOT IN (
         'confirmed_by_agent'::public.order_status,
         'ready_to_pickup'::public.order_status,
         'out_for_delivery'::public.order_status) THEN
      RAISE EXCEPTION 'Invalid State: Order % is marked as % and cannot be modified. Only confirmed, ready or out for delivery orders can trigger this notification.', v_order_number, v_current_status::text;
    END IF;
  ELSE
    IF v_current_status NOT IN (
         'confirmed_by_agent'::public.order_status,
         'ready_to_pickup'::public.order_status) THEN
      RAISE EXCEPTION 'Invalid State: Order % is marked as % and cannot be modified. Only confirmed or ready orders can trigger pickup notifications.', v_order_number, v_current_status::text;
    END IF;
  END IF;

  -- 6. Payment status validation (unchanged): success required for points/card;
  --    cash_at_pickup can be anything.
  IF v_payment_method IN ('points'::public.payment_method, 'card'::public.payment_method) THEN
    IF v_payment_status IS DISTINCT FROM 'success'::public.payment_status THEN
      RAISE EXCEPTION 'Payment Protection: Cannot trigger pickup notification for order %. Payment status must be success for points/card payments (current status: %).', v_order_number, COALESCE(v_payment_status::text, 'NULL');
    END IF;
  ELSIF v_payment_method = 'cash_at_pickup'::public.payment_method THEN
    NULL; -- payment_status can be anything
  ELSE
    RAISE EXCEPTION 'Payment Protection: Cannot trigger pickup notification. Payment method is not set.';
  END IF;

  -- 7. Status update + customer notification
  IF v_is_delivery THEN
    IF v_current_status <> 'out_for_delivery'::public.order_status THEN
      UPDATE public.orders
      SET status = 'out_for_delivery'::public.order_status,
          updated_at = now()
      WHERE id = p_order_id;
    END IF;

    PERFORM public.create_notification(
      v_customer_id,
      'order_out_for_delivery'::public.notification_event,
      'Order #' || v_order_number || ' is on its way to you.',
      p_order_id,
      NULL
    );
  ELSE
    IF v_current_status = 'confirmed_by_agent'::public.order_status THEN
      UPDATE public.orders
      SET status = 'ready_to_pickup'::public.order_status,
          updated_at = now()
      WHERE id = p_order_id;
    END IF;

    PERFORM public.create_notification(
      v_customer_id,
      'order_ready_for_pickup'::public.notification_event,
      'Good news! Your order #' || v_order_number || ' is fully packed and ready for pickup at your chosen branch location.',
      p_order_id,
      NULL
    );
  END IF;

  -- 8. Return payload (same keys as before)
  RETURN jsonb_build_object(
    'success', true,
    'message', CASE
      WHEN v_is_delivery AND v_current_status = 'out_for_delivery' THEN 'Order status maintained. Out for delivery notification re-sent to customer.'
      WHEN v_is_delivery THEN 'Order is out for delivery. Status updated and customer notified.'
      WHEN v_current_status = 'ready_to_pickup' THEN 'Order status maintained. Pickup notification re-sent to customer.'
      ELSE 'Fulfillment track completed. Status updated and customer notified.'
    END,
    'order_id', p_order_id,
    'order_number', v_order_number,
    'notified_customer_id', v_customer_id
  );
END;
$$;

ALTER FUNCTION "public"."agent_trigger_pickup_notification"("p_order_id" "uuid") OWNER TO "postgres";
