


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE EXTENSION IF NOT EXISTS "pg_cron" WITH SCHEMA "pg_catalog";






CREATE EXTENSION IF NOT EXISTS "pg_net" WITH SCHEMA "extensions";






COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "hypopg" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "index_advisor" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE TYPE "public"."alternative_request_status" AS ENUM (
    'pending',
    'resolved'
);


ALTER TYPE "public"."alternative_request_status" OWNER TO "postgres";


CREATE TYPE "public"."gender_type" AS ENUM (
    'male',
    'female',
    'other'
);


ALTER TYPE "public"."gender_type" OWNER TO "postgres";


CREATE TYPE "public"."inventory_mode" AS ENUM (
    'tracked',
    'in_stock',
    'out_stock'
);


ALTER TYPE "public"."inventory_mode" OWNER TO "postgres";


CREATE TYPE "public"."language_type" AS ENUM (
    'en',
    'fr'
);


ALTER TYPE "public"."language_type" OWNER TO "postgres";


CREATE TYPE "public"."membership_status" AS ENUM (
    'pending_payment',
    'active',
    'expired',
    'cancelled'
);


ALTER TYPE "public"."membership_status" OWNER TO "postgres";


CREATE TYPE "public"."membership_type" AS ENUM (
    'none',
    'regular',
    'silver_prepay',
    'gold_prepay'
);


ALTER TYPE "public"."membership_type" OWNER TO "postgres";


CREATE TYPE "public"."notification_event" AS ENUM (
    'new_order_for_agent',
    'order_confirmed',
    'alternative_accepted',
    'order_completed',
    'points_earned',
    'weekly_prepay_points',
    'prepay_joined',
    'prepay_cancelled',
    'prepay_end_options',
    'alternative_suggested',
    'order_cancelled',
    'order_rejected',
    'admin_announcement',
    'referral_joined',
    'referral_completed',
    'alternative_rejected',
    'order_placed',
    'order_ready_for_pickup',
    'order_cash_at_pickup',
    'order_payment_success'
);


ALTER TYPE "public"."notification_event" OWNER TO "postgres";


CREATE TYPE "public"."order_status" AS ENUM (
    'pending',
    'confirmed_by_agent',
    'completed',
    'cancelled',
    'rejected',
    'ready_to_pickup',
    'payment_failed'
);


ALTER TYPE "public"."order_status" OWNER TO "postgres";


CREATE TYPE "public"."payment_method" AS ENUM (
    'points',
    'cash_at_pickup',
    'card'
);


ALTER TYPE "public"."payment_method" OWNER TO "postgres";


CREATE TYPE "public"."payment_status" AS ENUM (
    'initiated',
    'success',
    'failed',
    'refunded'
);


ALTER TYPE "public"."payment_status" OWNER TO "postgres";


CREATE TYPE "public"."point_transaction_type" AS ENUM (
    'purchase_earned',
    'weekly_bonus',
    'referral_bonus',
    'redeemed_for_purchase',
    'refund'
);


ALTER TYPE "public"."point_transaction_type" OWNER TO "postgres";


CREATE TYPE "public"."prepay_plan_type" AS ENUM (
    'silver',
    'gold'
);


ALTER TYPE "public"."prepay_plan_type" OWNER TO "postgres";


CREATE TYPE "public"."prepay_status" AS ENUM (
    'active',
    'cancelled',
    'completed'
);


ALTER TYPE "public"."prepay_status" OWNER TO "postgres";


CREATE TYPE "public"."referral_status" AS ENUM (
    'pending',
    'completed'
);


ALTER TYPE "public"."referral_status" OWNER TO "postgres";


CREATE TYPE "public"."stripe_payment_status" AS ENUM (
    'initiated',
    'processing',
    'requires_action',
    'success',
    'failed',
    'canceled',
    'refunded'
);


ALTER TYPE "public"."stripe_payment_status" OWNER TO "postgres";


CREATE TYPE "public"."user_role" AS ENUM (
    'customer',
    'agent',
    'admin'
);


ALTER TYPE "public"."user_role" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."activate_regular_membership"("p_user_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_start_date date := (now() AT TIME ZONE 'utc')::date;
  v_end_date date := (now() AT TIME ZONE 'utc' + INTERVAL '12 months')::date;
BEGIN
  -- 1. 🔒 Security Check: Service Role Only
  IF auth.role() IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'Unauthorized: This operation requires service role privileges.';
  END IF;

  -- 2. ✅ Role Check: Only customers can activate membership
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = p_user_id AND role = 'customer'
  ) THEN
    RAISE EXCEPTION 'Only customers can activate membership';
  END IF;

  -- 3. ✅ Idempotent: Do nothing if already active and not expired
  IF EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = p_user_id
      AND membership_status = 'active'
      AND membership_end_date > CURRENT_DATE
  ) THEN
    RETURN;
  END IF;

  -- 4. 🚀 Update Profile
  UPDATE public.profiles
  SET
    membership_type = 'regular',
    membership_status = 'active',
    membership_start_date = v_start_date,
    membership_end_date = v_end_date,
    is_registered = true, 
    updated_at = now()
  WHERE id = p_user_id;

  -- 5. 💰 Update Membership Payments Table
  -- We populate the membership period fields you've defined
  UPDATE public.membership_payments
  SET 
    status = 'success',
    membership_from = v_start_date, -- 🆕 Syncing with profile dates
    membership_to = v_end_date,     -- 🆕 Syncing with profile dates
    updated_at = now()
  WHERE user_id = p_user_id 
    AND status IN ('initiated');

END;$$;


ALTER FUNCTION "public"."activate_regular_membership"("p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."add_points"("p_user_id" "uuid", "p_amount" integer, "p_type" "public"."point_transaction_type", "p_order_id" "uuid", "p_description" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
begin
  -- Update running balance
  update profiles
  set total_points = total_points + p_amount
  where id = p_user_id;

  -- Insert ledger entry
  insert into point_transactions (
    user_id,
    point,
    transaction_type,
    related_order_id,
    description
  )
  values (
    p_user_id,
    p_amount,
    p_type,
    p_order_id,
    p_description
  );
end;
$$;


ALTER FUNCTION "public"."add_points"("p_user_id" "uuid", "p_amount" integer, "p_type" "public"."point_transaction_type", "p_order_id" "uuid", "p_description" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."agent_cancel_stale_confirmed_order"("p_order_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
    v_agent_id uuid := auth.uid();
    v_agent_location_id uuid;
    v_customer_id uuid;
    v_order_number text;
    v_current_status public.order_status;
    v_payment_status public.payment_status;
BEGIN
    -- 1️⃣ Authentication Check
    IF v_agent_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required'
            USING HINT = 'User must be logged in.';
    END IF;

    -- 2️⃣ Block Check
    PERFORM assert_not_blocked();

    -- 3️⃣ Security & Role Verification: Fetch Agent's Pickup Location Boundary
    SELECT assigned_location_id INTO v_agent_location_id
    FROM public.profiles 
    WHERE id = v_agent_id AND role = 'agent';

    IF v_agent_location_id IS NULL THEN
        RAISE EXCEPTION 'Unauthorized: This operation is restricted strictly to assigned branch fulfillment agents.';
    END IF;

    -- 4️⃣ Fetch Order Context & Enforce Geographic Location Constraints
    -- Row-lock via FOR UPDATE to protect transactional parameters during status evaluation
    SELECT user_id, order_number, status, payment_status
    INTO v_customer_id, v_order_number, v_current_status, v_payment_status
    FROM public.orders
    WHERE id = p_order_id AND pickup_location_id = v_agent_location_id
    FOR UPDATE;

    IF v_customer_id IS NULL THEN
        RAISE EXCEPTION 'Access Denied: Inbound order tracking mapping not found or belongs to another location footprint.';
    END IF;

    -- 5️⃣ State Guard: Order must be explicitly confirmed_by_agent
    IF v_current_status IS DISTINCT FROM 'confirmed_by_agent'::public.order_status THEN
        RAISE EXCEPTION 'Invalid State: Order % is marked as % and cannot be cancelled by the agent via this routine. Only confirmed orders can be flagged as stale.', 
            v_order_number, v_current_status::text;
    END IF;

    -- 6️⃣ Payment Protection: Block cancellation if the transaction was already paid successfully
    IF v_payment_status = 'success'::public.payment_status THEN
        RAISE EXCEPTION 'Payment Protection: Cannot cancel order %. Funds have already been successfully processed (payment_status: success).', 
            v_order_number;
    END IF;

    -- 7️⃣ Atomic Status Transition
    UPDATE public.orders
    SET
        status = 'cancelled'::public.order_status,
        cancelled_at = now(),
        cancelled_by = 'agent'::public.user_role,
        updated_at = now()
    WHERE id = p_order_id;


    -- 9️⃣ Return Package Response Payload
    RETURN jsonb_build_object(
        'success', true,
        'message', 'Stale order successfully updated to cancelled state. Customer notified.',
        'order_id', p_order_id,
        'order_number', v_order_number,
        'previous_payment_status', COALESCE(v_payment_status::text, 'NULL')
    );
END;$$;


ALTER FUNCTION "public"."agent_cancel_stale_confirmed_order"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."agent_trigger_pickup_notification"("p_order_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$-- 

DECLARE
  v_agent_id uuid := auth.uid();
  v_agent_location_id uuid;
  v_customer_id uuid;
  v_order_number text;
  v_current_status public.order_status;
  v_payment_method public.payment_method;
  v_payment_status public.payment_status;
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

  -- 4. Verification & Inbound Constraints mapping
  SELECT user_id, order_number, status, payment_method, payment_status
  INTO v_customer_id, v_order_number, v_current_status, v_payment_method, v_payment_status
  FROM public.orders
  WHERE id = p_order_id AND pickup_location_id = v_agent_location_id
  FOR UPDATE; -- Lock transaction tracking lane row to protect operational parameters

  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'Access Denied: Inbound invoice mapping not found or order tracking belongs to another location footprint.';
  END IF;

  /* ----------------------------------------------------------------------
     5️⃣ Status Validation (Allows confirmed_by_agent OR ready_to_pickup)
  ---------------------------------------------------------------------- */
  -- 🔄 UPDATED: Accept either status; reject everything else (pending, completed, etc.)
  IF v_current_status NOT IN ('confirmed_by_agent'::public.order_status, 'ready_to_pickup'::public.order_status) THEN
    RAISE EXCEPTION 'Invalid State: Order % is marked as % and cannot be modified. Only confirmed or ready orders can trigger pickup notifications.', v_order_number, v_current_status::text;
  END IF;

  -- 6. Payment Status Validation (payment status must be success for points and card. If cash_at_pickup, payment_status can be anything)
  IF v_payment_method IN ('points'::public.payment_method, 'card'::public.payment_method) THEN
    IF v_payment_status IS DISTINCT FROM 'success'::public.payment_status THEN
      RAISE EXCEPTION 'Payment Protection: Cannot trigger pickup notification for order %. Payment status must be success for points/card payments (current status: %).', v_order_number, COALESCE(v_payment_status::text, 'NULL');
    END IF;
  ELSIF v_payment_method = 'cash_at_pickup'::public.payment_method THEN
    -- payment_status can be anything
  ELSE
    RAISE EXCEPTION 'Payment Protection: Cannot trigger pickup notification. Payment method is not set.';
  END IF;

  /* ----------------------------------------------------------------------
     7️⃣ Conditional Status Update
  ---------------------------------------------------------------------- */
  -- 🆕 NEW: Only update table rows if the order is transitioning out of 'confirmed_by_agent'
  IF v_current_status = 'confirmed_by_agent'::public.order_status THEN
    UPDATE public.orders
    SET
      status = 'ready_to_pickup'::public.order_status,
      updated_at = now()
    WHERE id = p_order_id;
  END IF;

  /* ----------------------------------------------------------------------
     8️⃣ Notify Customer (Always Runs)
  ---------------------------------------------------------------------- */
  -- This executes whether the status was just updated or if it was already 'ready_to_pickup'
  PERFORM public.create_notification(
    v_customer_id,
    'order_ready_for_pickup'::public.notification_event,
    'Good news! Your order #' || v_order_number || ' is fully packed and ready for pickup at your chosen branch location.',
    p_order_id,
    NULL
  );

  -- 9. Return Client JSON Serialization Package payload
  RETURN jsonb_build_object(
    'success', true,
    'message', CASE 
      WHEN v_current_status = 'ready_to_pickup' THEN 'Order status maintained. Pickup notification re-sent to customer.'
      ELSE 'Fulfillment track completed. Status updated and customer notified.'
    END,
    'order_id', p_order_id,
    'order_number', v_order_number,
    'notified_customer_id', v_customer_id
  );
END;$$;


ALTER FUNCTION "public"."agent_trigger_pickup_notification"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."agent_update_order_status"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_agent_id uuid := auth.uid();
  v_agent_location uuid;
  v_current_status public.order_status;
  v_customer_id uuid;
  v_payment_method public.payment_method; 
  v_payment_status public.payment_status; 
  v_order_number text; 
  r RECORD;
BEGIN
  /* ----------------------------------------
     1️⃣ Validate agent & lock row 🔒
  ---------------------------------------- */
  SELECT assigned_location_id INTO v_agent_location
  FROM public.profiles WHERE id = auth.uid() AND role = 'agent';

  IF v_agent_location IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: only agents can update order status'
      USING HINT = 'Unauthorized: only agents can update order status';
  END IF;

  -- Lock the order row and fetch state context variables
  SELECT 
    status, 
    user_id,
    payment_method,
    payment_status,
    order_number
  INTO 
    v_current_status, 
    v_customer_id,
    v_payment_method,
    v_payment_status,
    v_order_number
  FROM public.orders
  WHERE id = p_order_id AND pickup_location_id = v_agent_location
  FOR UPDATE; 

  IF v_current_status IS NULL THEN
    RAISE EXCEPTION 'Order not found or belongs to another location'
      USING HINT = 'Order not found or belongs to another location';
  END IF;

  /* ----------------------------------------
     2️⃣ Guards & Transitions
  ---------------------------------------- */
  IF v_current_status IN ('cancelled', 'completed', 'rejected') THEN
   RAISE EXCEPTION 'Order is already % and cannot be changed', v_current_status
      USING HINT = 'Order is already ' || v_current_status || ' and cannot be changed';
  END IF;

  -- Suggestion check
  IF v_current_status = 'pending' AND p_new_status = 'confirmed_by_agent' THEN
    IF EXISTS (SELECT 1 FROM public.order_alternative_requests WHERE order_id = p_order_id AND status = 'pending') THEN
      RAISE EXCEPTION 'Unresolved items: Please handle alternative suggestions first.'
        USING HINT = 'Unresolved items: Please handle alternative suggestions first.';
    END IF;
  END IF;

  /* ----------------------------------------
     3️⃣ Financial Guard Rails (Fulfillment to Completion Gap)
  ---------------------------------------- */
  IF p_new_status = 'completed'::public.order_status THEN

    IF v_current_status NOT IN ('confirmed_by_agent'::public.order_status, 'ready_to_pickup'::public.order_status) THEN
      RAISE EXCEPTION 'Order must be confirmed or ready to pickup before completion'
        USING HINT = 'Current status is ' || v_current_status || '. Order must be confirmed_by_agent or ready_to_pickup.';
    END IF;

    -- 🛡️ Data Integrity Check: Ensure payment parameters are not NULL
    IF v_payment_method IS NULL OR v_payment_status IS NULL THEN
      RAISE EXCEPTION 'Payment Protection: Missing payment parameters.'
        USING HINT = 'payment_method and payment_status must not be null to complete an order.';
    END IF;

    -- 🛡️ Security Check: Points payment must be upfront successful
    IF v_payment_method = 'points'::public.payment_method 
       AND (v_payment_status IS DISTINCT FROM 'success'::public.payment_status) THEN
      RAISE EXCEPTION 'Payment Protection: Cannot complete order. Points transaction has not been debited successfully.'
        USING HINT = 'Check client point ledger balances.';
    END IF;

    -- 🛡️ Security Check: Prevent card handover if payment capture failed/is missing
    IF v_payment_method = 'card'::public.payment_method 
       AND (v_payment_status IS DISTINCT FROM 'success'::public.payment_status) THEN
      RAISE EXCEPTION 'Payment Protection: Cannot complete order. Card transaction has not been captured successfully yet.'
        USING HINT = 'Please check the Stripe dashboard tracking state for this invoice.';
    END IF;

    -- 🛡️ Security Check: Cash at pickup must be initiated (or success) since collection happens at handoff
    IF v_payment_method = 'cash_at_pickup'::public.payment_method 
       AND (v_payment_status NOT IN ('initiated'::public.payment_status, 'success'::public.payment_status)) THEN
      RAISE EXCEPTION 'Payment Protection: Cannot complete order. Cash collection lifecycle status must be initiated.'
        USING HINT = 'Verify cash is being received at the collection counter.';
    END IF;
  END IF;

  /* ----------------------------------------
     4️⃣ Stock Deduction Logic (on completion)
  ---------------------------------------- */
  IF p_new_status = 'completed' THEN
    FOR r IN
      SELECT product_id, quantity FROM public.order_items
      WHERE order_id = p_order_id AND removed_by_agent = false
    LOOP
      UPDATE public.product_inventory
      SET stock_quantity = stock_quantity - r.quantity
      WHERE product_id = r.product_id 
        AND pickup_location_id = v_agent_location
        AND stock_mode = 'tracked'; 

      IF NOT EXISTS (
        SELECT 1 FROM public.product_inventory 
        WHERE product_id = r.product_id AND pickup_location_id = v_agent_location
      ) THEN
       RAISE EXCEPTION 'Inventory record missing for product ID % at this location', r.product_id
          USING HINT = 'Inventory record missing for product ID ' || r.product_id || ' at this location';
      END IF;
    END LOOP;
  END IF;

  /* ----------------------------------------
     5️⃣ Atomic Table Document Updates
  ---------------------------------------- */
  UPDATE public.orders
  SET
    status = p_new_status,
    rejected_reason = CASE WHEN p_new_status = 'rejected' THEN p_reason ELSE rejected_reason END,
    processed_by_agent_id = CASE 
      WHEN v_current_status = 'pending' AND p_new_status IN ('confirmed_by_agent', 'rejected') 
      THEN v_agent_id ELSE processed_by_agent_id 
    END,
    -- 🆕 Automate Cash Lifecycle Resolution
    payment_status = CASE 
      WHEN p_new_status = 'completed'::public.order_status AND v_payment_method = 'cash_at_pickup'::public.payment_method 
      THEN 'success'::public.payment_status 
      ELSE payment_status 
    END,
    updated_at = now()
  WHERE id = p_order_id;

  -- Re-query payment status value to output accurate results in client logs
  SELECT payment_status INTO v_payment_status FROM public.orders WHERE id = p_order_id;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Fulfillment tracking parameters updated by agent.',
    'order_id', p_order_id,
    'order_number', v_order_number,
    'new_order_status', p_new_status,
    'current_payment_status', v_payment_status
  );

END;$$;


ALTER FUNCTION "public"."agent_update_order_status"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."agent_update_order_status_old"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text" DEFAULT NULL::"text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_agent_id uuid := auth.uid();
  v_agent_location uuid;
  v_current_status public.order_status;
  v_customer_id uuid;
  r RECORD;
BEGIN
  /* ----------------------------------------
     1️⃣ Validate agent & lock row 🔒
  ---------------------------------------- */
  SELECT assigned_location_id INTO v_agent_location
  FROM profiles WHERE id = auth.uid() AND role = 'agent';

  IF v_agent_location IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: only agents can update order status'
      USING HINT = 'Unauthorized: only agents can update order status';
  END IF;

  -- Fetch refund data and lock the order row
  SELECT 
    status, 
    user_id
  INTO v_current_status, v_customer_id
  FROM orders
  WHERE id = p_order_id AND pickup_location_id = v_agent_location
  FOR UPDATE; 

  IF v_current_status IS NULL THEN
    RAISE EXCEPTION 'Order not found or belongs to another location'
      USING HINT = 'Order not found or belongs to another location';
  END IF;

  /* ----------------------------------------
     2️⃣ Guards & Transitions
  ---------------------------------------- */
  IF v_current_status IN ('cancelled', 'completed', 'rejected') THEN
   RAISE EXCEPTION 'Order is already % and cannot be changed', v_current_status
      USING HINT = 'Order is already ' || v_current_status || ' and cannot be changed';
  END IF;

  -- Suggestion check
  IF v_current_status = 'pending' AND p_new_status = 'confirmed_by_agent' THEN
    IF EXISTS (SELECT 1 FROM order_alternative_requests WHERE order_id = p_order_id AND status = 'pending') THEN
      RAISE EXCEPTION 'Unresolved items: Please handle alternative suggestions first.'
        USING HINT = 'Unresolved items: Please handle alternative suggestions first.';
    END IF;
  END IF;

  /* ----------------------------------------
     4️⃣ Stock Deduction Logic (on completion)
  ---------------------------------------- */
  IF p_new_status = 'completed' THEN
    IF v_current_status <> 'confirmed_by_agent' THEN
      RAISE EXCEPTION 'Order must be confirmed before completion'
        USING HINT = 'Order must be confirmed before completion';
    END IF;

    FOR r IN
      SELECT product_id, quantity FROM public.order_items
      WHERE order_id = p_order_id AND removed_by_agent = false
    LOOP
      -- 🆕 Updated Deduction Logic:
      -- We only update 'stock_quantity' if the mode is 'tracked'
      UPDATE public.product_inventory
      SET stock_quantity = stock_quantity - r.quantity
      WHERE product_id = r.product_id 
        AND pickup_location_id = v_agent_location
        AND stock_mode = 'tracked'; -- 🛡️ Critical: Only subtract if tracking is enabled

      -- If the record exists but isn't 'tracked', the UPDATE above will affect 0 rows.
      -- We must check if the record exists at all to ensure data integrity.
      IF NOT EXISTS (
        SELECT 1 FROM public.product_inventory 
        WHERE product_id = r.product_id AND pickup_location_id = v_agent_location
      ) THEN
       RAISE EXCEPTION 'Inventory record missing for product ID % at this location', r.product_id
          USING HINT = 'Inventory record missing for product ID ' || r.product_id || ' at this location';
      END IF;
      
    END LOOP;
  END IF;


  UPDATE orders
  SET
    status = p_new_status,
    rejected_reason = CASE WHEN p_new_status = 'rejected' THEN p_reason ELSE rejected_reason END,
    processed_by_agent_id = CASE 
      WHEN v_current_status = 'pending' AND p_new_status IN ('confirmed_by_agent', 'rejected') 
      THEN v_agent_id ELSE processed_by_agent_id 
    END,
    updated_at = now()
  WHERE id = p_order_id;

END;$$;


ALTER FUNCTION "public"."agent_update_order_status_old"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."apply_coupon"("p_coupon_code" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
    v_coupon record;
    v_user_id uuid := auth.uid();
BEGIN
    -- 0. Security Check
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- 1. Fetch coupon details
    SELECT * INTO v_coupon
    FROM public.membership_coupon
    WHERE id = 1;

    -- 2. Validation logic
    IF v_coupon.promo_code IS DISTINCT FROM p_coupon_code THEN
        RETURN jsonb_build_object(
            'is_valid', false,
            'message', 'Invalid coupon code.'
        );
    END IF;

    IF NOT v_coupon.promo_is_active THEN
        RETURN jsonb_build_object(
            'is_valid', false,
            'message', 'This coupon is no longer active.'
        );
    END IF;

    IF v_coupon.promo_current_usage >= v_coupon.promo_max_usage THEN
        RETURN jsonb_build_object(
            'is_valid', false,
            'message', 'Coupon usage limit has been reached.'
        );
    END IF;

    -- 3. Success
    RETURN jsonb_build_object(
        'is_valid', true,
        'message', 'Coupon is valid!'
    );
END;
$$;


ALTER FUNCTION "public"."apply_coupon"("p_coupon_code" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_profile public.profiles%ROWTYPE;
    v_start_date date := (now() AT TIME ZONE 'utc')::date;
    v_end_date date := (now() AT TIME ZONE 'utc' + INTERVAL '12 months')::date;
    v_promo_successful boolean := false;
    v_has_initiated_payment boolean;
BEGIN
    -- 1. Security Check
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- 2. Fetch Profile
    SELECT * INTO v_profile FROM public.profiles WHERE id = v_user_id;
    IF v_profile.id IS NULL THEN
        RAISE EXCEPTION 'Profile not found.';
    END IF;

    -- 3. Check is_registered status
    IF v_profile.is_registered IS NOT TRUE THEN
        RAISE EXCEPTION 'User is not registered. Please complete registration first.';
    END IF;

    -- 4. Check if membership is already active
    IF v_profile.membership_status = 'active' THEN
        RAISE EXCEPTION 'Membership is already active.';
    END IF;

    -- 5. Check if any initiated/pending payment exists in membership_payments
    SELECT EXISTS (
        SELECT 1 
        FROM public.membership_payments 
        WHERE user_id = v_user_id 
          AND status = 'initiated'::public.payment_status
    ) INTO v_has_initiated_payment;

    IF v_has_initiated_payment THEN
        RAISE EXCEPTION 'A pending or initiated payment exists. Please cancel the pending payment intent before applying a coupon.';
    END IF;

    -- 6. Atomic Coupon Validation (Single-Row Logic)
    IF p_coupon_code IS NULL OR trim(p_coupon_code) = '' THEN
        RAISE EXCEPTION 'Coupon code cannot be empty.';
    END IF;

    UPDATE public.membership_coupon
    SET promo_current_usage = promo_current_usage + 1,
        updated_at = now()
    WHERE id = 1 
      AND promo_code = trim(p_coupon_code)
      AND promo_is_active = true 
      AND promo_current_usage < promo_max_usage
    RETURNING true INTO v_promo_successful;

    IF v_promo_successful IS NOT TRUE THEN
        RAISE EXCEPTION 'Invalid coupon code or promotion limit reached.'
        USING 
            DETAIL = 'COUPON_INVALID',
            HINT = 'Please check the coupon code and try again.',
            ERRCODE = 'P0001';
    END IF;

    -- 7. Update Profile to Active Regular Membership
    UPDATE public.profiles
    SET
        membership_type = 'regular',
        membership_status = 'active',
        membership_start_date = v_start_date,
        membership_end_date = v_end_date,
        updated_at = now()
    WHERE id = v_user_id;

    -- 8. Record Successful Free Entry in membership_payments
    INSERT INTO public.membership_payments (
        user_id, amount, status, 
        payment_source, membership_from, membership_to, updated_at
    )
    VALUES (
        v_user_id, 0.00, 'success', 
        'coupon', v_start_date, v_end_date, now()
    );

    -- 9. Success Response
    RETURN jsonb_build_object(
        'status', 'success',
        'message', 'Coupon applied successfully! Your membership has been activated.'
    );
END;
$$;


ALTER FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."assert_not_blocked"() RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'auth'
    AS $$DECLARE
  v_user uuid;
BEGIN
  v_user := auth.uid();

  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING HINT = 'Authentication required';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = v_user
      AND blocked = true
  ) THEN
    RAISE EXCEPTION 'Account is blocked'
      USING HINT = 'Account is blocked';
  END IF;
END;$$;


ALTER FUNCTION "public"."assert_not_blocked"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."auto_expire_memberships"() RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$BEGIN
  -- 1. Update the status for anyone whose time is up
  UPDATE public.profiles
  SET 
    membership_status = 'expired',
    updated_at = now()
  WHERE 
    membership_status = 'active' 
    -- Only expire if the end date is strictly in the past (UTC)
    AND membership_end_date < (now() AT TIME ZONE 'utc')::date;

  -- 2. Optional: Log the action or notify
  RAISE NOTICE 'Checked memberships and updated expired accounts.';
END;$$;


ALTER FUNCTION "public"."auto_expire_memberships"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."cancel_order"("p_order_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_actor_id uuid := auth.uid();
  v_actor_role user_role;
  v_order_status order_status;
  v_order_owner uuid;
  v_message text;
BEGIN
  /*is blocked user check */
  PERFORM assert_not_blocked();
  /* ----------------------------------------
     1️⃣ Fetch actor role
  ---------------------------------------- */
  SELECT role
  INTO v_actor_role
  FROM profiles
  WHERE id = v_actor_id;

  /* ----------------------------------------
     2️⃣ Fetch order info
  ---------------------------------------- */
  SELECT
    user_id,
    status
  INTO
    v_order_owner,
    v_order_status
  FROM orders
  WHERE id = p_order_id;

  IF v_order_owner IS NULL THEN
    RAISE EXCEPTION 'Order not found'
      USING HINT = 'Order not found';
  END IF;

  /* ----------------------------------------
     3️⃣ Status validation
  ---------------------------------------- */
  IF v_order_status = 'completed' THEN
    RAISE EXCEPTION 'Completed orders cannot be cancelled'
      USING HINT = 'Completed orders cannot be cancelled';
  END IF;

  /* ----------------------------------------
     4️⃣ Role-based cancellation rules
  ---------------------------------------- */

  -- Customer: only own order + pending
  IF v_actor_role = 'customer' THEN
    IF v_actor_id <> v_order_owner THEN
      RAISE EXCEPTION 'Customers can cancel only their own orders'
        USING HINT = 'Customers can cancel only their own orders';
    END IF;

    IF v_order_status <> 'pending' THEN
      RAISE EXCEPTION 'Customers can cancel only pending orders'
        USING HINT = 'Customers can cancel only pending orders';
    END IF;

    v_message := 'Your order was cancelled by you.';
  END IF;

  -- Agent: assigned pickup location + limited statuses
  IF v_actor_role = 'agent' THEN
    IF NOT EXISTS (
      SELECT 1
      FROM orders o
      JOIN profiles a ON a.id = v_actor_id
      WHERE o.id = p_order_id
        AND o.pickup_location_id = a.assigned_location_id
    ) THEN
      RAISE EXCEPTION 'Agent not authorized to cancel this order'
        USING HINT = 'Agent not authorized to cancel this order';
    END IF;

    IF v_order_status NOT IN ('pending', 'confirmed_by_agent') THEN
      RAISE EXCEPTION 'Agent cannot cancel this order at this stage'
        USING HINT = 'Agent cannot cancel this order at this stage';
    END IF;

    v_message := 'Your order was cancelled by the pickup location.';
  END IF;

  -- Admin (optional future-proofing)
  IF v_actor_role = 'admin' THEN
    v_message := 'Your order was cancelled by admin.';
  END IF;

  /* ----------------------------------------
     5️⃣ Cancel the order
  ---------------------------------------- */
  UPDATE orders
  SET
    status = 'cancelled',
    cancelled_at = now(),
    cancelled_by = v_actor_role
  WHERE id = p_order_id;

  /* ----------------------------------------
     6️⃣ Notify order owner (customer)
  ---------------------------------------- */
  PERFORM create_notification(
    v_order_owner,
    'order_cancelled',
    v_message,
    p_order_id,
    NULL
  );
END;$$;


ALTER FUNCTION "public"."cancel_order"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."cancel_order_by_customer"("p_order_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_actor_id uuid := auth.uid();
  v_actor_role user_role;
  v_order_status order_status;
  v_order_owner uuid;
  v_payment_status payment_status;
BEGIN
  -- 1. Authentication Check
  IF v_actor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING HINT = 'User must be logged in to cancel an order.';
  END IF;

  -- 2. Block Check
  PERFORM assert_not_blocked();

  -- 3. Fetch order info
  SELECT user_id, status, payment_status
  INTO v_order_owner, v_order_status, v_payment_status
  FROM public.orders
  WHERE id = p_order_id;

  IF v_order_owner IS NULL THEN
    RAISE EXCEPTION 'Order not found'
      USING HINT = 'The provided order ID does not exist.';
  END IF;

  -- 4. Owner Check
  IF v_actor_id IS DISTINCT FROM v_order_owner THEN
    RAISE EXCEPTION 'Unauthorized: You can only cancel your own orders'
      USING HINT = 'The authenticated user does not own this order.';
  END IF;

  -- 5. Fetch and Verify Customer Role
  SELECT role INTO v_actor_role FROM public.profiles WHERE id = v_actor_id;
  IF v_actor_role IS DISTINCT FROM 'customer' THEN
    RAISE EXCEPTION 'Access Denied: Only customers can use this function to cancel orders'
      USING HINT = 'Only customers can cancel orders through this endpoint.';
  END IF;

  -- 6. Status and Payment Status Validation
  IF v_order_status NOT IN ('pending', 'confirmed_by_agent') THEN
    RAISE EXCEPTION 'Invalid State: Only pending or confirmed orders can be cancelled'
      USING HINT = 'Current order status is: ' || v_order_status::text;
  END IF;

  IF v_order_status = 'confirmed_by_agent' THEN
    IF v_payment_status IS NOT NULL AND v_payment_status IS DISTINCT FROM 'failed' THEN
      RAISE EXCEPTION 'Invalid State: Confirmed orders with successful or initiated payments cannot be cancelled'
        USING HINT = 'Current payment status is: ' || COALESCE(v_payment_status::text, 'NULL');
    END IF;
  END IF;

  -- 7. Update order status to 'cancelled'
  UPDATE public.orders
  SET
    status = 'cancelled',
    cancelled_at = now(),
    cancelled_by = 'customer',
    updated_at = now()
  WHERE id = p_order_id;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Order cancelled',
    'order_id', p_order_id
  );

END;$$;


ALTER FUNCTION "public"."cancel_order_by_customer"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."create_notification"("p_user_id" "uuid", "p_event" "public"."notification_event", "p_message" "text", "p_order_id" "uuid" DEFAULT NULL::"uuid", "p_prepay_plan_id" "uuid" DEFAULT NULL::"uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  INSERT INTO notifications (
    user_id,
    event,
    message,
    order_id,
    prepay_plan_id
  )
  VALUES (
    p_user_id,
    p_event,
    p_message,
    p_order_id,
    p_prepay_plan_id
  );
END;
$$;


ALTER FUNCTION "public"."create_notification"("p_user_id" "uuid", "p_event" "public"."notification_event", "p_message" "text", "p_order_id" "uuid", "p_prepay_plan_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."generate_order_number"() RETURNS "text"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'extensions'
    AS $$
BEGIN
  -- Returns format: ORD-YYYYMMDD-XXXXXX
  RETURN 'ORD-' || to_char(now(), 'YYYYMMDD') || '-' || 
         upper(substring(gen_random_uuid()::text, 1, 6));
END;
$$;


ALTER FUNCTION "public"."generate_order_number"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_admin_dashboard_insights"() RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  result json;
BEGIN
  -- 🔒 Ensure only admins can access
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT json_build_object(

    /* =========================
       OVERVIEW COUNTS
    ========================== */
    'total_customers', (
      SELECT count(*) FROM profiles
      WHERE role = 'customer' AND is_deleted = false
    ),

    'total_agents', (
      SELECT count(*) FROM profiles
      WHERE role = 'agent' AND is_deleted = false
    ),

    'total_products', (
      SELECT count(*) FROM products
      WHERE is_deleted = false
    ),

    'total_categories', (
      SELECT count(*) FROM categories
      WHERE is_deleted = false
    ),

    'total_orders', (
      SELECT count(*) FROM orders
    ),

    'pickup_locations', (
      SELECT count(*) FROM pickup_locations
      WHERE is_deleted = false
    ),

    /* =========================
       ORDER INSIGHTS
    ========================== */
    'orders_today', (
      SELECT count(*)
      FROM orders
      WHERE created_at::date = CURRENT_DATE
    ),

    'pending_orders', (
      SELECT count(*)
      FROM orders
      WHERE status = 'pending'
    ),

    'completed_orders', (
      SELECT count(*)
      FROM orders
      WHERE status = 'completed'
    ),

    /* =========================
       MEMBERSHIP & PREPAY
    ========================== */
    'active_memberships', (
      SELECT count(*)
      FROM profiles
      WHERE membership_status = 'active'
    ),

    'active_prepay_plans', (
      SELECT count(*)
      FROM prepay_plans
      WHERE status = 'active'
    ),

    /* =========================
       POINTS & REVENUE
    ========================== */
    'total_points_issued', (
      SELECT COALESCE(sum(point), 0)
      FROM point_transactions
    ),

    'total_revenue', (
      SELECT COALESCE(sum(total_amount), 0)
      FROM orders
      WHERE status = 'completed'
    ),

    'revenue_today', (
      SELECT COALESCE(sum(total_amount), 0)
      FROM orders
      WHERE status = 'completed'
        AND created_at::date = CURRENT_DATE
    ),

    /* =========================
       RECENT CUSTOMERS
    ========================== */
    'recent_customers', (
      SELECT json_agg(x)
      FROM (
        SELECT
          id,
          full_name,
          email,
          membership_status,
          created_at
        FROM profiles
        WHERE role = 'customer'
          AND is_deleted = false
        ORDER BY created_at DESC
        LIMIT 10
      ) x
    ),

    /* =========================
       RECENT ORDERS
    ========================== */
    'recent_orders', (
      SELECT json_agg(x)
      FROM (
        SELECT
          o.id,
          o.order_number,
          o.status,
          o.total_amount,
          o.created_at,
          p.full_name AS customer_name
        FROM orders o
        JOIN profiles p ON p.id = o.user_id
        ORDER BY o.created_at DESC
        LIMIT 10
      ) x
    )

  ) INTO result;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_admin_dashboard_insights"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_agent_available_products"("p_search" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_agent_id uuid := auth.uid();
  v_location_id uuid;
  result jsonb;
BEGIN
  -- 1. Get the location assigned to this specific agent
  SELECT assigned_location_id INTO v_location_id
  FROM profiles
  WHERE id = v_agent_id AND role = 'agent';

  IF v_location_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: User is not an agent or has no assigned location.'
      USING HINT = 'Unauthorized: User is not an agent or has no assigned location.';
  END IF;

  -- 2. Fetch products that have stock > 0 at that specific location
  SELECT COALESCE(jsonb_agg(x), '[]'::jsonb) INTO result
  FROM (
    SELECT 
      p.id,
      p.name_en,
      p.name_fr,
      b.name_en AS brand_name, -- 🆕 Added brand name field
      p.image_url,
      pi.points_earned,
      pi.price as price, 
      get_product_offer_price(p.id,v_location_id) AS offer_price,
      p.quantity_label,
      COALESCE(pi.stock_quantity, 0) AS stock_quantity,
      pi.stock_mode,
      po.offer_type, 
      po.offer_value,
      CASE 
        WHEN pi.stock_mode = 'in_stock' THEN true
        WHEN pi.stock_mode = 'out_stock' THEN false
        ELSE COALESCE(pi.stock_quantity, 0) > 0 
      END as is_available
    FROM products p
    INNER JOIN product_inventory pi ON pi.product_id = p.id 
      AND pi.pickup_location_id = v_location_id 
    LEFT JOIN brands b ON b.id = p.brand_id -- 🆕 Added join to brands table
    LEFT JOIN product_offers po
      ON po.product_id = p.id AND po.is_active = true AND po.is_deleted = false
      AND po.start_date <= now() AND (po.end_date IS NULL OR po.end_date >= now())
    WHERE pi.pickup_location_id = v_location_id
      AND p.is_active = true
      AND p.is_deleted = false
      -- 3. Apply search filter if provided
      AND (p_search IS NULL
       OR p.name_en ILIKE '%' || p_search || '%' 
       OR p.name_fr ILIKE '%' || p_search || '%' 
       OR b.name_en ILIKE '%' || p_search || '%')
    ORDER BY p.name_en ASC
  ) x;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_agent_available_products"("p_search" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_agent_order_detail"("p_order_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_agent_id uuid := auth.uid();
  v_location_id uuid;
  result jsonb;
BEGIN
  /*is blocked user check */
  PERFORM assert_not_blocked();
  /* ----------------------------------------
     1️⃣ Validate agent & fetch location
  ---------------------------------------- */
  SELECT assigned_location_id
  INTO v_location_id
  FROM profiles
  WHERE id = v_agent_id
    AND role = 'agent';

  IF v_location_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: not an agent or no pickup location assigned'
      USING HINT = 'Unauthorized: not an agent or no pickup location assigned';
  END IF;

  /* ----------------------------------------
     2️⃣ Validate order belongs to agent location
  ---------------------------------------- */
  IF NOT EXISTS (
    SELECT 1
    FROM orders
    WHERE id = p_order_id
      AND pickup_location_id = v_location_id
  ) THEN
    RAISE EXCEPTION 'Access denied: order does not belong to your location'
      USING HINT = 'Access denied: order does not belong to your location';
  END IF;

  /* ----------------------------------------
     3️⃣ Build full order detail
  ---------------------------------------- */
  SELECT jsonb_build_object(
    'order', jsonb_build_object(
      'order_id', o.id,
      'order_number', o.order_number,
      'status', o.status,
      'payment_method', o.payment_method,
      'payment_status', o.payment_status,
      'subtotal_amount', o.subtotal_amount,
      'tax_amount', o.tax_amount,
      'total_amount', o.total_amount,
      'total_points_redeemed', o.total_points_redeemed,
      'created_at', o.created_at,
      'cancelled_at', o.cancelled_at,
      'cancelled_by', o.cancelled_by,
      'rejected_reason',o.rejected_reason
    ),

    'customer', jsonb_build_object(
      'customer_id', p.id,
      'full_name', p.full_name,
      'email', p.email,    -- change if you store phone elsewhere
      'address', p.address,
      'phone',p.phone
    ),

    'pickup_location', jsonb_build_object(
      'pickup_location_id', pl.id,
      'name', pl.name,
      'address', pl.address
    ),

    'items', COALESCE((
  SELECT jsonb_agg(
    jsonb_build_object(
      'order_item_id', oi.id,
      'product_id', pr.id,
      'product_name_en', pr.name_en,
      'brand_name', b.name_en, -- 🆕 Added brand name
      'quantity_label', pr.quantity_label, -- 🆕 Added quantity label
      'image_url', pr.image_url,
      'quantity', oi.quantity,
      'price_at_purchase', oi.price_at_purchase,
      'removed_by_agent', oi.removed_by_agent,
      'removal_reason', oi.removal_reason,
      'suggested_products', COALESCE((
            SELECT jsonb_agg(
              jsonb_build_object(
                -- 'request_id', sub_oar.id,
                'id', spr.id,
                'name_en', spr.name_en,
                'brand_name', sb.name_en, 
                'quantity_label', spr.quantity_label,
                'image_url', spr.image_url,
                'quantity', sub_ai.suggested_quantity, -- 🆕 Now pulled from the child items table
                'status', sub_oar.status                -- 🆕 Stays on the parent request tracking row
              ) ORDER BY sub_ai.created_at ASC
            )
            FROM order_alternative_requests sub_oar
            JOIN order_alternative_items sub_ai ON sub_ai.alternative_request_id = sub_oar.id -- 🆕 Joins the new child items array
            JOIN products spr ON spr.id = sub_ai.product_id                                   -- 🆕 Joins products via child link
            LEFT JOIN brands sb ON sb.id = spr.brand_id
            WHERE sub_oar.order_item_id = oi.id
          ), '[]'::jsonb)
    )
    ORDER BY oi.created_at
  )
  FROM order_items oi
  JOIN products pr ON pr.id = oi.product_id
  LEFT JOIN brands b ON b.id = pr.brand_id
  WHERE oi.order_id = o.id
), '[]'::jsonb)

  )
  INTO result
  FROM orders o
  JOIN profiles p ON p.id = o.user_id
  JOIN pickup_locations pl ON pl.id = o.pickup_location_id
  WHERE o.id = p_order_id;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_agent_order_detail"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_agent_orders"("p_status" "public"."order_status" DEFAULT NULL::"public"."order_status") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_agent_id uuid := auth.uid();
  v_location_id uuid;
  result jsonb;
BEGIN
  /*is blocked user check */
  PERFORM assert_not_blocked();
  /* ----------------------------------------
     1️⃣ Validate agent
  ---------------------------------------- */
  SELECT assigned_location_id
  INTO v_location_id
  FROM profiles
  WHERE id = v_agent_id
    AND role = 'agent';

  IF v_location_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: not an agent or no pickup location assigned'
      USING HINT = 'Unauthorized: not an agent or no pickup location assigned';
  END IF;

  /* ----------------------------------------
     2️⃣ Fetch orders + customer details
  ---------------------------------------- */
  SELECT COALESCE(jsonb_agg(row_to_json(x)), '[]'::jsonb)
  INTO result
  FROM (
    SELECT
      o.id                AS order_id,
      o.order_number,
      o.status,
      o.payment_method,
      o.subtotal_amount,
      o.tax_amount,
      o.total_amount,
      o.total_points_redeemed,
      o.created_at,

      /* counts */
      (
        SELECT COUNT(*)
        FROM order_items oi
        WHERE oi.order_id = o.id
          AND oi.removed_by_agent = false
      ) AS item_count,

      /* 🆕 Suggested Product Logic */
      EXISTS (
        SELECT 1 
        FROM order_alternative_requests oar 
        WHERE oar.order_id = o.id 
          AND oar.status = 'pending'
      ) AS has_pending_suggestions,

     (
        SELECT COUNT(id) 
        FROM order_alternative_requests oar 
        WHERE oar.order_id = o.id
          AND oar.status = 'pending' -- ✅ Now only counts pending items
      ) AS pending_suggestions_count,

      -- customer details
      p.id                AS customer_id,
      p.full_name         AS customer_name,
      p.email             AS customer_email,

      -- pickup location
      pl.id               AS pickup_location_id,
      pl.name             AS pickup_location_name,
      pl.address          AS pickup_location_address

    FROM orders o
    JOIN profiles p ON p.id = o.user_id
    JOIN pickup_locations pl ON pl.id = o.pickup_location_id

    WHERE o.pickup_location_id = v_location_id
      AND (p_status IS NULL OR o.status = p_status)

    ORDER BY o.created_at DESC
  ) x;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_agent_orders"("p_status" "public"."order_status") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_agent_report"("p_date_from" "date" DEFAULT NULL::"date", "p_date_to" "date" DEFAULT NULL::"date", "p_agent_id" "uuid" DEFAULT NULL::"uuid", "p_location_id" "uuid" DEFAULT NULL::"uuid", "p_page" integer DEFAULT 1, "p_page_size" integer DEFAULT 20) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_offset  int := (p_page - 1) * p_page_size;
  v_total   int;
  v_rows    jsonb;
  v_summary jsonb;
BEGIN
  -- 🔒 Admin Check
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  -- 1️⃣ Count distinct agents who have actually processed orders within filters
  SELECT COUNT(DISTINCT o.processed_by_agent_id)
  INTO v_total
  FROM orders o
  WHERE o.processed_by_agent_id IS NOT NULL
    AND (p_agent_id    IS NULL OR o.processed_by_agent_id = p_agent_id)
    AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
    AND (p_date_from   IS NULL OR o.created_at::date >= p_date_from)
    AND (p_date_to     IS NULL OR o.created_at::date <= p_date_to);

  -- 2️⃣ Fetch Agent-wise performance data
  SELECT COALESCE(jsonb_agg(r), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      a.id                                                    AS agent_id,
      a.full_name                                             AS agent_name,
      a.email                                                 AS agent_email,
      pl.name                                                 AS assigned_location,
      -- Order Statistics
      COUNT(o.id)                                             AS total_handled,
      COUNT(o.id) FILTER (WHERE o.status = 'completed')       AS completed_count,
      COUNT(o.id) FILTER (WHERE o.status = 'rejected')        AS rejected_count,
      -- Financials
      COALESCE(SUM(o.total_amount) FILTER (WHERE o.status = 'completed'), 0) AS revenue_generated,
      -- Points Logic (Aggregated from order_items)
      COALESCE(SUM(
        (SELECT SUM(oi.points_earned_at_purchase * oi.quantity)
         FROM order_items oi
         WHERE oi.order_id = o.id AND oi.removed_by_agent = false)
      ) FILTER (WHERE o.status = 'completed'), 0)             AS points_issued,
      -- Ratios
      ROUND(100.0 * COUNT(o.id) FILTER (WHERE o.status = 'completed') / NULLIF(COUNT(o.id), 0), 2) AS completion_rate,
      ROUND(100.0 * COUNT(o.id) FILTER (WHERE o.status = 'rejected') / NULLIF(COUNT(o.id), 0), 2)  AS rejection_rate
    FROM orders o
    JOIN profiles a          ON a.id = o.processed_by_agent_id
    LEFT JOIN pickup_locations pl ON pl.id = o.pickup_location_id
    WHERE (p_agent_id    IS NULL OR o.processed_by_agent_id = p_agent_id)
      AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
      AND (p_date_from   IS NULL OR o.created_at::date >= p_date_from)
      AND (p_date_to     IS NULL OR o.created_at::date <= p_date_to)
    GROUP BY a.id, a.full_name, a.email, pl.name
    ORDER BY total_handled DESC
    LIMIT p_page_size OFFSET v_offset
  ) r;

  -- 3️⃣ Overall Summary
  SELECT jsonb_build_object(
    'total_agents_active',   COUNT(DISTINCT o.processed_by_agent_id),
    'total_orders_processed',COUNT(o.id),
    'total_revenue',         COALESCE(SUM(o.total_amount) FILTER (WHERE o.status = 'completed'), 0),
    'avg_completion_rate',   ROUND(100.0 * COUNT(o.id) FILTER (WHERE o.status = 'completed') / NULLIF(COUNT(o.id), 0), 2)
  )
  INTO v_summary
  FROM orders o
  WHERE (p_agent_id    IS NULL OR o.processed_by_agent_id = p_agent_id)
    AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
    AND (p_date_from   IS NULL OR o.created_at::date >= p_date_from)
    AND (p_date_to     IS NULL OR o.created_at::date <= p_date_to);

  RETURN jsonb_build_object(
    'data',        v_rows,
    'summary',     v_summary,
    'pagination',  jsonb_build_object(
      'total_agents', v_total,
      'current_page', p_page,
      'total_pages',  CEIL(v_total::numeric / p_page_size)
    )
  );
END;$$;


ALTER FUNCTION "public"."get_agent_report"("p_date_from" "date", "p_date_to" "date", "p_agent_id" "uuid", "p_location_id" "uuid", "p_page" integer, "p_page_size" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_all_brands"() RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  result jsonb;
BEGIN
  /* 0️⃣ Security Check */
  PERFORM assert_not_blocked();

  /* 1️⃣ Fetch, format, and aggregate active brands ordered alphabetically */
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', b.id, 
        'name_en', b.name_en, 
        'name_fr', b.name_fr,
        'image', b.image
      )
      ORDER BY b.name_en ASC
    ), 
    '[]'::jsonb
  )
  INTO result
  FROM public.brands b
  WHERE b.is_active = true 
    AND b.is_deleted = false;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_all_brands"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_all_pickup_locations"() RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', id, 
      'name', name, 
      'name_fr', name_fr,
      'address', address,
      'address_fr', address_fr
    )
  ), '[]'::jsonb)
  INTO result
  FROM public.pickup_locations
  WHERE is_active = true 
    AND is_deleted = false;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_all_pickup_locations"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_checkout_details"() RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  v_insufficient_item RECORD;
  v_available_points integer; 
  v_subtotal numeric(10,2);
  v_total_tax numeric(10,2);
  v_grand_total numeric(10,2);
  v_points_needed integer;
  v_total_points_earned integer;
  result jsonb;
BEGIN
  /* -----------------------------------------------------------
     1️⃣ Pre-checks: Auth & Location
  ----------------------------------------------------------- */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING HINT =  'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  -- Resolve the location and current points balance strictly from the profile
  SELECT default_pickup_location_id, total_points 
  INTO v_default_location_id, v_available_points
  FROM profiles 
  WHERE id = v_user_id;

  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'Default pickup location not set in profile' 
      USING HINT = 'Default pickup location not set in profile';
  END IF;

/* -----------------------------------------------------------
     2️⃣ Updated Stock Validation Logic
  ----------------------------------------------------------- */
  SELECT 
    p.name_en, 
    ci.quantity as requested, 
    COALESCE(pi.stock_quantity, 0) as available,
    pi.stock_mode
  INTO v_insufficient_item
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  LEFT JOIN product_inventory pi 
    ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id
  WHERE ci.user_id = v_user_id
    AND (
      -- Case 1: Mode is 'out_stock' (Always fails)
      pi.stock_mode = 'out_stock' 
      OR 
      -- Case 2: Mode is 'tracked' and quantity is not enough
      (pi.stock_mode = 'tracked' AND (pi.stock_quantity IS NULL OR pi.stock_quantity < ci.quantity))
      OR
      -- Case 3: No inventory record exists at all for this location
      pi.stock_mode IS NULL
    )
  LIMIT 1;

  IF v_insufficient_item.name_en IS NOT NULL THEN
    RAISE EXCEPTION 'ERR_STOCK_INSUFFICIENT' 
      USING HINT = CASE 
        WHEN v_insufficient_item.stock_mode = 'out_stock' OR v_insufficient_item.available = 0 
          THEN v_insufficient_item.name_en || ' is currently out of stock at your location'
        WHEN v_insufficient_item.stock_mode IS NULL
          THEN v_insufficient_item.name_en || ' is not carried at this location'
        ELSE 'Only ' || v_insufficient_item.available || ' units available for ' || v_insufficient_item.name_en
      END,
      DETAIL = jsonb_build_object(
        'product_name', v_insufficient_item.name_en,
        'available_qty', v_insufficient_item.available,
        'mode', v_insufficient_item.stock_mode
      )::text;
  END IF;

  /* -----------------------------------------------------------
     3️⃣ Totals Calculation (For Points Logic)
  ----------------------------------------------------------- */
  SELECT 
    COALESCE(SUM(get_product_offer_price(p.id,v_default_location_id) * ci.quantity), 0),
    COALESCE(SUM(ROUND((get_product_offer_price(p.id,v_default_location_id) * ci.quantity) * (COALESCE(t.percentage, 0) / 100), 2)), 0),
    COALESCE(SUM(pi.points_earned * ci.quantity), 0)
  INTO v_subtotal, v_total_tax, v_total_points_earned
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  INNER JOIN product_inventory pi ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id
  LEFT JOIN taxes t ON t.id = p.tax_id
  WHERE ci.user_id = v_user_id AND p.is_active = true AND p.is_deleted = false;

  v_grand_total := v_subtotal + v_total_tax;
  v_points_needed := (v_grand_total * 100)::integer;

  /* -----------------------------------------------------------
     4️⃣ Build Final Response (Return Structure Preserved)
  ----------------------------------------------------------- */
  SELECT jsonb_build_object(

    /* Current User Balance */
    'user_available_points', v_available_points,
    
    /* Points Needed Logic injected into root as requested earlier */
    'points_needed_to_pay', v_points_needed,
    'can_pay_with_points', (v_available_points >= v_points_needed),

    /* Location Details */
    'selected_location', (
      SELECT jsonb_build_object(
        'id', id, 
        'name', name, 
        'address', address,
        'allowed_payment_methods', allowed_payment_methods
        )
      FROM pickup_locations 
      WHERE id = v_default_location_id
    ),

    /* Detailed Order Items */
    'order_items', (
      SELECT COALESCE(jsonb_agg(x), '[]'::jsonb)
      FROM (
        SELECT
          p.id AS product_id,
          p.name_en AS product_name,
          ci.quantity AS qty,
          get_product_offer_price(p.id,v_default_location_id) AS offer_price,
          ROUND(
            (get_product_offer_price(p.id,v_default_location_id) * ci.quantity) * (COALESCE(t.percentage, 0) / 100), 
            2
          )::numeric(10,2) AS item_tax,
          ROUND(get_product_offer_price(p.id,v_default_location_id) * ci.quantity, 2)::numeric(10,2) AS item_subtotal,
          (pi_item.points_earned * ci.quantity) AS total_points
        FROM cart_items ci
        JOIN products p ON p.id = ci.product_id
        INNER JOIN product_inventory pi_item ON pi_item.product_id = p.id AND pi_item.pickup_location_id = v_default_location_id
        LEFT JOIN taxes t ON t.id = p.tax_id
        WHERE ci.user_id = v_user_id
          AND p.is_active = true
          AND p.is_deleted = false
      ) x
    ),

    'sub_total', v_subtotal,

    'total_tax', v_total_tax,

    'total_points', v_total_points_earned

  ) INTO result;

  -- Add the grand total (sub_total + total_tax)
  result := result || jsonb_build_object(
    'grand_total', v_grand_total
  );

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_checkout_details"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_home_data_v1"("p_location_id" "uuid" DEFAULT NULL::"uuid", "p_category_id" "uuid" DEFAULT NULL::"uuid", "p_search" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_target_location_id uuid;
  v_kitchen_category_id uuid;
  v_is_registered boolean := false;
  v_unread_count integer := 0;
  v_is_auth boolean := false; 
  result jsonb;
BEGIN

  /* ----------------------------------------
     0️⃣ Resolve Location & User Context
  ---------------------------------------- */
  IF v_user_id IS NOT NULL THEN
    v_is_auth := true; -- Set to true for logged-in users
    -- Authenticated: Get data from profile
    SELECT 
      default_pickup_location_id, 
      is_registered
    INTO 
      v_target_location_id, 
      v_is_registered
    FROM profiles 
    WHERE id = v_user_id;

    -- Calculate notifications for the real user
    SELECT count(*) INTO v_unread_count
    FROM notifications 
    WHERE (user_id = v_user_id OR user_id IS NULL)
      AND is_read = false 
      AND is_deleted = false
      AND created_at::date = CURRENT_DATE;
  ELSE
    -- Guest: Use the provided location_id
    v_target_location_id := p_location_id;
    v_is_registered := false;
    v_unread_count := 0;
  END IF;

  -- Fallback: If still no location, we can't show products accurately
  IF v_target_location_id IS NULL THEN
    RAISE EXCEPTION 'Location ID is required for guest users'
      USING HINT = 'Please provide a location_id.';
  END IF;

  /* ----------------------------------------
     1️⃣ Resolve Kitchen Equipment category
  ---------------------------------------- */
  SELECT id INTO v_kitchen_category_id
  FROM categories
  WHERE name_en = 'Kitchen Equipment' AND is_active = true AND is_deleted = false
  LIMIT 1;

  /* ----------------------------------------
     2️⃣ Build response
  ---------------------------------------- */
  SELECT jsonb_build_object(
    'is_auth', v_is_auth, -- 🆕 Added to response
    'is_registered', v_is_registered,
    'unread_notifications_count', v_unread_count,

    'banners', (
      SELECT COALESCE(jsonb_agg(
        jsonb_build_object('id', id,'title_fr', title_fr, 'title', title, 'image', image)
        ORDER BY title ASC
      ), '[]'::jsonb)
      FROM banners WHERE is_active = true AND is_deleted = false
    ),

    'categories', (
      SELECT COALESCE(jsonb_agg(
        jsonb_build_object('id', id, 'name_en', name_en, 'name_fr', name_fr)
        ORDER BY name_en ASC
      ), '[]'::jsonb)
      FROM categories WHERE is_active = true AND is_deleted = false
    ),
    
    'top_brands', (
      SELECT COALESCE(jsonb_agg(tb), '[]'::jsonb)
      FROM (
        SELECT b.id, b.name_en, b.name_fr, b.image
        FROM brands b
        LEFT JOIN points_sold_by_brand_location ps 
          ON ps.brand_id = b.id AND ps.pickup_location_id = v_target_location_id
        WHERE b.is_active = true AND b.is_deleted = false
        -- ORDER BY COALESCE(ps.total_points_sold, 0) DESC, 
        ORDER BY b.name_en ASC
        LIMIT 5
      ) tb
    ),
    'pickup_locations', (
      SELECT COALESCE(jsonb_agg(
        jsonb_build_object(
          'id', id, 
          'name', name, 
          'name_fr', name_fr,
          'address', address,
          'address_fr', address_fr,
          'is_default', (id = v_target_location_id)
        )
        ORDER BY name ASC
      ), '[]'::jsonb)
      FROM pickup_locations
      WHERE is_active = true AND is_deleted = false
    ),

    'products', (
      SELECT COALESCE(jsonb_agg(x), '[]'::jsonb)
      FROM (
        SELECT
          p.id, 
          p.name_en, 
          p.name_fr, 
          p.quantity_label, 
          pi.points_earned,
          pi.price as price, 
          p.image_url,
          pi.stock_mode,
          CASE 
            WHEN pi.stock_mode = 'in_stock' THEN true
            WHEN pi.stock_mode = 'out_stock' THEN false
            ELSE COALESCE(pi.stock_quantity, 0) > 0 
          END as is_available,
          COALESCE(pi.stock_quantity, 0) AS stock_quantity,
          po.offer_type, 
          po.offer_value,
          -- IMPORTANT: Use the public-safe version if you created one, 
          -- or ensure the function allows NULL auth.uid()
          get_product_offer_price(p.id, v_target_location_id) AS offer_price
        FROM products p
        INNER JOIN product_inventory pi 
          ON pi.product_id = p.id AND pi.pickup_location_id = v_target_location_id 
        LEFT JOIN product_offers po
          ON po.product_id = p.id AND po.is_active = true AND po.is_deleted = false
          AND po.start_date <= now() AND (po.end_date IS NULL OR po.end_date >= now())
        WHERE p.is_active = true AND p.is_deleted = false
          AND (p_category_id IS NULL OR p.category_id = p_category_id)
          AND (p_search IS NULL OR p.name_en ILIKE '%' || p_search || '%')
      ORDER BY p.name_en ASC
      LIMIT 8
      ) x
    )

  ) INTO result;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_home_data_v1"("p_location_id" "uuid", "p_category_id" "uuid", "p_search" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_membership_report"("p_interval" "text" DEFAULT 'monthly'::"text", "p_date_from" "date" DEFAULT NULL::"date", "p_date_to" "date" DEFAULT NULL::"date", "p_location_id" "uuid" DEFAULT NULL::"uuid", "p_membership_type" "text" DEFAULT NULL::"text", "p_membership_status" "text" DEFAULT NULL::"text", "p_page" integer DEFAULT 1, "p_page_size" integer DEFAULT 20) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_offset  int := (p_page - 1) * p_page_size;
  v_total   int;
  v_rows    jsonb;
  v_summary jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  SELECT COUNT(*)
  INTO v_total
  FROM profiles p
  LEFT JOIN membership_payments mp
    ON mp.user_id = p.id AND mp.status = 'success'
  WHERE p.role = 'customer'
    AND p.is_deleted = false
    AND (p_membership_type   IS NULL OR p.membership_type::text   = p_membership_type)
    AND (p_membership_status IS NULL OR p.membership_status::text = p_membership_status)
    AND (p_date_from IS NULL OR p.membership_start_date >= p_date_from)
    AND (p_date_to   IS NULL OR p.membership_start_date <= p_date_to)
    AND (p_location_id IS NULL OR mp.pickup_location_id = p_location_id);

  SELECT COALESCE(jsonb_agg(r), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      p.membership_id,
      p.full_name,
      p.email,
      p.gender,
      p.city,
      p.state,
      -- Location from most recent successful payment
      (SELECT pl.name
       FROM membership_payments mp2
       JOIN pickup_locations pl ON pl.id = mp2.pickup_location_id
       WHERE mp2.user_id = p.id AND mp2.status = 'success'
       ORDER BY mp2.created_at DESC LIMIT 1)               AS location_name,
      p.membership_type,
      p.membership_status,
      p.membership_start_date,
      p.membership_end_date,
      -- Total paid (sum of all successful membership payments)
      COALESCE((
        SELECT SUM(mp3.amount)
        FROM membership_payments mp3
        WHERE mp3.user_id = p.id AND mp3.status = 'success'
      ), 0)                                                AS total_membership_paid,
      -- Order stats
      (SELECT COUNT(*) FROM orders o
       WHERE o.user_id = p.id AND o.status = 'completed'
         AND (p_date_from IS NULL OR o.created_at::date >= p_date_from)
         AND (p_date_to   IS NULL OR o.created_at::date <= p_date_to))
                                                           AS total_orders,
      (SELECT COALESCE(SUM(o.total_amount), 0) FROM orders o
       WHERE o.user_id = p.id AND o.status = 'completed'
         AND (p_date_from IS NULL OR o.created_at::date >= p_date_from)
         AND (p_date_to   IS NULL OR o.created_at::date <= p_date_to))
                                                           AS total_spent,
      p.total_points                                       AS current_points_balance,
      p.created_at                                         AS member_since
    FROM profiles p
    LEFT JOIN membership_payments mp
      ON mp.user_id = p.id AND mp.status = 'success'
    WHERE p.role = 'customer'
      AND p.is_deleted = false
      AND (p_membership_type   IS NULL OR p.membership_type::text   = p_membership_type)
      AND (p_membership_status IS NULL OR p.membership_status::text = p_membership_status)
      AND (p_date_from IS NULL OR p.membership_start_date >= p_date_from)
      AND (p_date_to   IS NULL OR p.membership_start_date <= p_date_to)
      AND (p_location_id IS NULL OR mp.pickup_location_id = p_location_id)
    GROUP BY p.id
    ORDER BY p.membership_start_date DESC NULLS LAST
    LIMIT p_page_size OFFSET v_offset
  ) r;

  SELECT jsonb_build_object(
    'total_members',         COUNT(*),
    'active_members',        COUNT(*) FILTER (WHERE p.membership_status = 'active'),
    'expired_members',       COUNT(*) FILTER (WHERE p.membership_status = 'expired'),
    'cancelled_members',     COUNT(*) FILTER (WHERE p.membership_status = 'cancelled'),
    'regular_members',       COUNT(*) FILTER (WHERE p.membership_type   = 'regular'),
    'silver_prepay_members', COUNT(*) FILTER (WHERE p.membership_type   = 'silver_prepay'),
    'gold_prepay_members',   COUNT(*) FILTER (WHERE p.membership_type   = 'gold_prepay'),
    'total_membership_revenue', COALESCE((
      SELECT SUM(mp4.amount) FROM membership_payments mp4
      WHERE mp4.status = 'success'
        AND (p_location_id IS NULL OR mp4.pickup_location_id = p_location_id)
    ), 0)
  )
  INTO v_summary
  FROM profiles p
  WHERE p.role = 'customer'
    AND p.is_deleted = false
    AND (p_membership_type   IS NULL OR p.membership_type::text   = p_membership_type)
    AND (p_membership_status IS NULL OR p.membership_status::text = p_membership_status)
    AND (p_date_from IS NULL OR p.membership_start_date >= p_date_from)
    AND (p_date_to   IS NULL OR p.membership_start_date <= p_date_to);

  RETURN jsonb_build_object(
    'data',       v_rows,
    'summary',    v_summary,
    'pagination', jsonb_build_object(
      'total',      v_total,
      'page',       p_page,
      'page_size',  p_page_size,
      'total_pages',CEIL(v_total::numeric / p_page_size)
    )
  );
END;
$$;


ALTER FUNCTION "public"."get_membership_report"("p_interval" "text", "p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_membership_type" "text", "p_membership_status" "text", "p_page" integer, "p_page_size" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_my_cart_with_offers"() RETURNS SETOF "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
    v_user_id uuid := auth.uid();
    v_location_id uuid;
BEGIN
    /* 1️⃣ Resolve User's Default Location */
    SELECT default_pickup_location_id INTO v_location_id
    FROM public.profiles
    WHERE id = v_user_id;

    -- Failsafe: If no location is set, we can't determine pricing
    IF v_location_id IS NULL THEN
        RAISE EXCEPTION 'Location not set';
    END IF;

    
    RETURN QUERY
    SELECT 
        jsonb_build_object(
            'id', c.id,
            'user_id', c.user_id,
            'product_id', c.product_id,
            'quantity', c.quantity,
            'created_at', c.created_at,
            'updated_at', c.updated_at,
            'products', jsonb_build_object(
                'id', p.id,
                'price', get_product_offer_price(p.id, v_location_id), -- 💰 Injected Offer Price
                'tax_id', p.tax_id,
                'name_en', p.name_en,
                'name_fr', p.name_fr,
                'brand_id', p.brand_id,
                'image_url', p.image_url,
                'is_active', p.is_active,
                'created_at', p.created_at,
                'is_deleted', p.is_deleted,
                'updated_at', p.updated_at,
                'category_id', p.category_id,
                'points_earned', pi.points_earned,
                'quantity_label', p.quantity_label
            )
        )
    FROM cart_items c -- ✅ Using the correct table name from your schema
    JOIN products p ON c.product_id = p.id
    INNER JOIN product_inventory pi ON pi.product_id = p.id 
        AND pi.pickup_location_id = v_location_id
    WHERE c.user_id = auth.uid() -- 🔐 Secure: Only the logged-in user's items
    AND p.is_deleted = false
    ORDER BY c.created_at DESC;
END;$$;


ALTER FUNCTION "public"."get_my_cart_with_offers"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_points_report"("p_date_from" "date" DEFAULT NULL::"date", "p_date_to" "date" DEFAULT NULL::"date", "p_location_id" "uuid" DEFAULT NULL::"uuid", "p_transaction_type" "text" DEFAULT NULL::"text", "p_page" integer DEFAULT 1, "p_page_size" integer DEFAULT 20) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_offset  int := (p_page - 1) * p_page_size;
  v_total   int;
  v_rows    jsonb;
  v_summary jsonb;
BEGIN
  -- 🔒 Admin Security Check
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  -- 1️⃣ Count total transactions matching filters
  SELECT COUNT(*)
  INTO v_total
  FROM point_transactions pt
  LEFT JOIN orders o ON o.id = pt.related_order_id
  WHERE (p_date_from        IS NULL OR pt.created_at::date  >= p_date_from)
    AND (p_date_to          IS NULL OR pt.created_at::date  <= p_date_to)
    AND (p_transaction_type IS NULL OR pt.transaction_type::text = p_transaction_type)
    AND (p_location_id      IS NULL OR o.pickup_location_id = p_location_id);

  -- 2️⃣ Fetch Transaction Rows
  SELECT COALESCE(jsonb_agg(r), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      pt.id                       AS transaction_id,
      p.membership_id,
      p.full_name                 AS customer_name,
      p.email                     AS customer_email,
      pt.transaction_type,
      pt.point,
      pt.description,
      o.order_number              AS related_order_number,
      pl.name                     AS location_name,
      pt.created_at
    FROM point_transactions pt
    JOIN profiles p ON p.id = pt.user_id
    LEFT JOIN orders          o  ON o.id  = pt.related_order_id
    LEFT JOIN pickup_locations pl ON pl.id = o.pickup_location_id
    WHERE (p_date_from        IS NULL OR pt.created_at::date  >= p_date_from)
      AND (p_date_to          IS NULL OR pt.created_at::date  <= p_date_to)
      AND (p_transaction_type IS NULL OR pt.transaction_type::text = p_transaction_type)
      AND (p_location_id      IS NULL OR o.pickup_location_id = p_location_id)
    ORDER BY pt.created_at DESC
    LIMIT p_page_size OFFSET v_offset
  ) r;

  -- 3️⃣ Summary Calculation (Aggregates based on filters)
  SELECT jsonb_build_object(
    'total_transactions',    COUNT(*),
    'issued_total',          COALESCE(SUM(pt.point) FILTER (WHERE pt.point > 0), 0),
    'redeemed_total',        ABS(COALESCE(SUM(pt.point) FILTER (WHERE pt.point < 0), 0)),
    'breakdown', jsonb_build_object(
        'purchase_earned',   COALESCE(SUM(pt.point) FILTER (WHERE pt.transaction_type = 'purchase_earned'), 0),
        'weekly_bonus',      COALESCE(SUM(pt.point) FILTER (WHERE pt.transaction_type = 'weekly_bonus'), 0),
        'referral_bonus',    COALESCE(SUM(pt.point) FILTER (WHERE pt.transaction_type = 'referral_bonus'), 0),
        'redeemed',          ABS(COALESCE(SUM(pt.point) FILTER (WHERE pt.transaction_type = 'redeemed_for_purchase'), 0))
    )
  )
  INTO v_summary
  FROM point_transactions pt
  LEFT JOIN orders o ON o.id = pt.related_order_id
  WHERE (p_date_from        IS NULL OR pt.created_at::date  >= p_date_from)
    AND (p_date_to          IS NULL OR pt.created_at::date  <= p_date_to)
    AND (p_transaction_type IS NULL OR pt.transaction_type::text = p_transaction_type)
    AND (p_location_id      IS NULL OR o.pickup_location_id = p_location_id);

  -- 4️⃣ Return combined result
  RETURN jsonb_build_object(
    'data',        v_rows,
    'summary',     v_summary,
    'pagination',  jsonb_build_object(
      'total_records', v_total,
      'current_page',  p_page,
      'total_pages',   CEIL(v_total::numeric / p_page_size)
    )
  );
END;
$$;


ALTER FUNCTION "public"."get_points_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_transaction_type" "text", "p_page" integer, "p_page_size" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_product_detail"("p_product_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  result jsonb;
BEGIN
  /* 0️⃣ Security Check */
  PERFORM assert_not_blocked();

  /* 1️⃣ Get User Location */
  SELECT default_pickup_location_id INTO v_default_location_id
  FROM public.profiles 
  WHERE id = v_user_id;

  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'LOCATION_NOT_SET';
  END IF;

  /* 2️⃣ Fetch Single Product Object */
  SELECT 
    jsonb_build_object(
      'id', p.id,
      'name_en', p.name_en,
      'name_fr', p.name_fr,
      'quantity_label', p.quantity_label,
      'points_earned', pi.points_earned,
      'price', pi.price, 
      'image_url', p.image_url,
      'stock_mode', pi.stock_mode,
      'is_available', (
        CASE 
          WHEN pi.stock_mode = 'in_stock' THEN true
          WHEN pi.stock_mode = 'out_stock' THEN false
          ELSE COALESCE(pi.stock_quantity, 0) > 0 
        END
      ),
      'stock_quantity', COALESCE(pi.stock_quantity, 0),
      'offer_type', po.offer_type,
      'offer_value', po.offer_value,
      'offer_price', get_product_offer_price(p.id, v_default_location_id)
    )
  INTO result
  FROM products p
  INNER JOIN product_inventory pi 
    ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id 
  LEFT JOIN product_offers po
    ON po.product_id = p.id AND po.is_active = true AND po.is_deleted = false
    AND po.start_date <= now() AND (po.end_date IS NULL OR po.end_date >= now())
  WHERE p.id = p_product_id 
    AND p.is_active = true 
    AND p.is_deleted = false;

  /* 3️⃣ Final Check */
  IF result IS NULL THEN
    RAISE EXCEPTION 'Product not available at your location or does not exist.';
  END IF;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_product_detail"("p_product_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_product_offer_price"("p_product_id" "uuid", "p_location_id" "uuid") RETURNS numeric
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_price numeric(10,2);
  v_offer record;
  v_discount numeric(10,2) := 0;
BEGIN
  /* 0️⃣ Safety check */
  -- PERFORM assert_not_blocked();

  /* ----------------------------------------
     1️⃣ Base product price (From Inventory Table)
  ---------------------------------------- */
  SELECT pi.price
  INTO v_price
  FROM public.product_inventory pi
  JOIN public.products p ON p.id = pi.product_id
  WHERE pi.product_id = p_product_id
    AND pi.pickup_location_id = p_location_id -- 🎯 Filter by location
    AND p.is_deleted = false
    AND p.is_active = true;

  -- 🛡️ If no price exists for this product at this specific location
  IF v_price IS NULL THEN
    RAISE EXCEPTION 'Product not available or priced at the selected location';
  END IF;

  /* ----------------------------------------
     2️⃣ Active offer (Remains Global or Product-linked)
  ---------------------------------------- */
  SELECT *
  INTO v_offer
  FROM public.product_offers
  WHERE product_id = p_product_id
    AND is_active = true
    AND is_deleted = false
    AND start_date <= now()
    AND (end_date IS NULL OR end_date >= now())
  ORDER BY start_date DESC
  LIMIT 1;

  /* ----------------------------------------
     3️⃣ Discount calculation (Applied to Location Price)
  ---------------------------------------- */
  IF FOUND THEN
    IF v_offer.offer_type = 'percentage' THEN
      v_discount := (v_price * v_offer.offer_value / 100);
    ELSIF v_offer.offer_type = 'flat' THEN
      v_discount := v_offer.offer_value;
    END IF;
  END IF;

  /* ----------------------------------------
     4️⃣ Final price (Never negative)
  ---------------------------------------- */
  RETURN GREATEST(v_price - v_discount, 0);
END;$$;


ALTER FUNCTION "public"."get_product_offer_price"("p_product_id" "uuid", "p_location_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_product_report"("p_date_from" "date" DEFAULT NULL::"date", "p_date_to" "date" DEFAULT NULL::"date", "p_location_id" "uuid" DEFAULT NULL::"uuid", "p_category_id" "uuid" DEFAULT NULL::"uuid", "p_brand_id" "uuid" DEFAULT NULL::"uuid", "p_page" integer DEFAULT 1, "p_page_size" integer DEFAULT 20) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_offset  int := (p_page - 1) * p_page_size;
  v_total   int;
  v_rows    jsonb;
  v_summary jsonb;
BEGIN
  -- 🔒 Admin Security Check
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  -- 1️⃣ Count only products that have at least one COMPLETED order
  -- This ensures pagination 'total_records' matches the actual rows returned
  SELECT COUNT(DISTINCT oi.product_id)
  INTO v_total
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  JOIN products p ON p.id = oi.product_id
  WHERE p.is_deleted = false
    AND o.status = 'completed' -- Strict filter
    AND (p_category_id IS NULL OR p.category_id = p_category_id)
    AND (p_brand_id    IS NULL OR p.brand_id    = p_brand_id)
    AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
    AND (p_date_from   IS NULL OR o.created_at::date >= p_date_from)
    AND (p_date_to     IS NULL OR o.created_at::date <= p_date_to);

  -- 2️⃣ Fetch Product Data
  SELECT COALESCE(jsonb_agg(r), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      p.id                                                          AS product_id,
      p.name_en                                                     AS product_name,                                               
      p.quantity_label,
      c.name_en                                                 AS category_name,
      b.name_en                                                     AS brand_name,
      -- 🆕 Points logic: specific location points or average across all locations
      COALESCE(
        (SELECT 
           CASE 
             WHEN p_location_id IS NOT NULL THEN pi.points_earned 
             ELSE AVG(pi.points_earned)::int 
           END
         FROM product_inventory pi 
         WHERE pi.product_id = p.id 
           AND (p_location_id IS NULL OR pi.pickup_location_id = p_location_id)
         GROUP BY pi.points_earned LIMIT 1
        ), 0)                                                       AS points_issued,
      -- Sales aggregates (Strictly Completed)
      SUM(oi.quantity)                                              AS units_sold,
      SUM(oi.price_at_purchase * oi.quantity)                       AS revenue,
      SUM(oi.tax_amount)                                            AS tax_collected
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    LEFT JOIN brands b     ON b.id = p.brand_id
    -- INNER JOIN forces exclusion of products with no completed orders
    JOIN order_items oi ON oi.product_id = p.id AND oi.removed_by_agent = false 
    JOIN orders o ON o.id = oi.order_id 
      AND o.status = 'completed' -- Strict filter
      AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
      AND (p_date_from   IS NULL OR o.created_at::date >= p_date_from)
      AND (p_date_to     IS NULL OR o.created_at::date <= p_date_to)
    WHERE p.is_deleted = false
      AND (p_category_id IS NULL OR p.category_id = p_category_id)
      AND (p_brand_id    IS NULL OR p.brand_id    = p_brand_id)
    GROUP BY p.id, p.name_en, p.quantity_label, c.name_en, b.name_en
    ORDER BY revenue DESC
    LIMIT p_page_size OFFSET v_offset
  ) r;

  -- 3️⃣ Global Summary (Strictly Completed)
  SELECT jsonb_build_object(
    'total_products_with_sales', v_total,
    'total_units_sold',          COALESCE(SUM(oi.quantity), 0),
    'total_revenue',             COALESCE(SUM(oi.price_at_purchase * oi.quantity), 0),
    'total_tax_collected',       COALESCE(SUM(oi.tax_amount), 0)
  )
  INTO v_summary
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  JOIN products p ON p.id = oi.product_id
  WHERE o.status = 'completed' -- Strict filter
    AND p.is_deleted = false
    AND oi.removed_by_agent = false
    AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
    AND (p_category_id IS NULL OR p.category_id = p_category_id)
    AND (p_brand_id    IS NULL OR p.brand_id    = p_brand_id)
    AND (p_date_from   IS NULL OR o.created_at::date >= p_date_from)
    AND (p_date_to     IS NULL OR o.created_at::date <= p_date_to);

  -- 4️⃣ Return Result
  RETURN jsonb_build_object(
    'data',        v_rows,
    'summary',     v_summary,
    'pagination',  jsonb_build_object(
      'total_records', v_total,
      'current_page',  p_page,
      'total_pages',   CEIL(v_total::numeric / p_page_size)
    )
  );
END;$$;


ALTER FUNCTION "public"."get_product_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_category_id" "uuid", "p_brand_id" "uuid", "p_page" integer, "p_page_size" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_products_brand"("p_brand_id" "uuid" DEFAULT NULL::"uuid", "p_search" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  result jsonb;
BEGIN
  /* 0️⃣ Blocked User Check */
  PERFORM assert_not_blocked();

  /* 1️⃣ Resolve Default Location from Profile */
  SELECT default_pickup_location_id INTO v_default_location_id
  FROM profiles 
  WHERE id = v_user_id;

  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'LOCATION_NOT_SET' 
      USING HINT = 'Please select a default pickup location in your profile settings.';
  END IF;

  /* 2️⃣ Build Unified JSON payload */
  SELECT jsonb_build_object(

    /* ---------------- Brands ---------------- */
    'brands', (
      SELECT COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'id', b.id,
            'name_en', b.name_en,
            'name_fr', b.name_fr,
            'image', b.image
          )
          ORDER BY b.name_en ASC
        ),
        '[]'::jsonb
      )
      FROM brands b
      WHERE b.is_active = true
        AND b.is_deleted = false
    ),

    /* ---------------- Products ---------------- */
    'products', (
      SELECT COALESCE(
        jsonb_agg(x),
        '[]'::jsonb
      )
      FROM (
        SELECT
          p.id,
          p.name_en,
          p.name_fr,
          p.quantity_label,
          pi.price::numeric(10,2),
          pi.stock_mode,
          p.image_url,
          CASE 
            WHEN pi.stock_mode = 'in_stock' THEN true
            WHEN pi.stock_mode = 'out_stock' THEN false
            ELSE COALESCE(pi.stock_quantity, 0) > 0 
          END as is_available,
          COALESCE(pi.stock_quantity, 0) AS stock_quantity,
          pi.points_earned,
          po.offer_type, 
          po.offer_value,
          get_product_offer_price(p.id, v_default_location_id) AS offer_price
        FROM products p
        INNER JOIN product_inventory pi 
          ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id
        INNER JOIN brands b 
          ON b.id = p.brand_id 
        LEFT JOIN product_offers po
          ON po.product_id = p.id AND po.is_active = true AND po.is_deleted = false
          AND po.start_date <= now() AND (po.end_date IS NULL OR po.end_date >= now())
        WHERE p.is_active = true
          AND p.is_deleted = false
          AND b.is_active = true 
          AND b.is_deleted = false
          AND (p_brand_id IS NULL OR p.brand_id = p_brand_id)
          AND (p_search IS NULL OR p.name_en ILIKE '%' || p_search || '%')
        ORDER BY p.created_at DESC
      ) x
    )

  )
  INTO result;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_products_brand"("p_brand_id" "uuid", "p_search" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_products_by_banner"("p_banner_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  result jsonb;
BEGIN
  /*is blocked user check */
  PERFORM assert_not_blocked();

  /* ----------------------------------------
     1️⃣ Resolve Default Location (Strict)
  ---------------------------------------- */
  SELECT default_pickup_location_id INTO v_default_location_id
  FROM profiles 
  WHERE id = v_user_id;

  -- ❌ Error if no location is assigned to the profile
  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'LOCATION_NOT_SET' 
      USING HINT = 'Please select a default pickup location in your profile settings.';
  END IF;

  /* ----------------------------------------
     2️⃣ Validate banner exists & is active
  ---------------------------------------- */
  IF NOT EXISTS (
    SELECT 1
    FROM banners
    WHERE id = p_banner_id
      AND is_active = true
      AND is_deleted = false
  ) THEN
    RAISE EXCEPTION 'Banner not found or inactive';
  END IF;

  /* ----------------------------------------
     3️⃣ Fetch products with location-specific stock
  ---------------------------------------- */
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'name_en', p.name_en,
        'name_fr', p.name_fr,
        'image_url', p.image_url,
        'price', pi.price::numeric(10,2),
        'offer_price', get_product_offer_price(p.id,v_default_location_id),
        'stock_mode',pi.stock_mode,
        'is_available',CASE 
            WHEN pi.stock_mode = 'in_stock' THEN true
            WHEN pi.stock_mode = 'out_stock' THEN false
            ELSE COALESCE(pi.stock_quantity, 0) > 0 
          END,
        'offer_type', po.offer_type, 
        'offer_value', po.offer_value,
        'points_earned', pi.points_earned,
        'quantity_label', p.quantity_label,
        'stock_quantity', COALESCE(pi.stock_quantity, 0)
      )
      ORDER BY p.name_en ASC
    ),
    '[]'::jsonb
  )
  INTO result
  FROM banner_products bp
  JOIN products p ON p.id = bp.product_id
  INNER JOIN product_inventory pi 
    ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id
  LEFT JOIN product_offers po
    ON po.product_id = p.id AND po.is_active = true AND po.is_deleted = false
    AND po.start_date <= now() AND (po.end_date IS NULL OR po.end_date >= now())
  WHERE bp.banner_id = p_banner_id
    AND p.is_active = true
    AND p.is_deleted = false;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_products_by_banner"("p_banner_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_products_categories"("p_category_id" "uuid" DEFAULT NULL::"uuid", "p_search" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  result jsonb;
BEGIN
  /*is blocked user check */
  PERFORM assert_not_blocked();

  /* ----------------------------------------
     1️⃣ Resolve Default Location (Strict)
  ---------------------------------------- */
  SELECT default_pickup_location_id INTO v_default_location_id
  FROM profiles 
  WHERE id = v_user_id;

  -- ❌ Raise error if location is missing
  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'LOCATION_NOT_SET' 
      USING HINT = 'Please select a default pickup location in your profile settings.';
  END IF;

  /* ----------------------------------------
     2️⃣ Build response
  ---------------------------------------- */
  SELECT jsonb_build_object(

    /* ---------------- Categories ---------------- */
    'categories', (
      SELECT COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'id', c.id,
            'name_en', c.name_en,
            'name_fr', c.name_fr
          )
          ORDER BY c.name_en ASC
        ),
        '[]'::jsonb
      )
      FROM categories c
      WHERE c.is_active = true
        AND c.is_deleted = false
    ),

    /* ---------------- Products ---------------- */
    'products', (
      SELECT COALESCE(
        jsonb_agg(x),
        '[]'::jsonb
      )
      FROM (
        SELECT
          p.id,
          p.name_en,
          p.name_fr,
          p.quantity_label,
          pi.price::numeric(10,2),
          pi.stock_mode,
          p.image_url,
           CASE 
            WHEN pi.stock_mode = 'in_stock' THEN true
            WHEN pi.stock_mode = 'out_stock' THEN false
            ELSE COALESCE(pi.stock_quantity, 0) > 0 
          END as is_available,
          COALESCE(pi.stock_quantity, 0) AS stock_quantity,
          pi.points_earned,
          po.offer_type, 
          po.offer_value,
          get_product_offer_price(p.id,v_default_location_id) AS offer_price
        FROM products p
        INNER JOIN product_inventory pi 
          ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id -- ✅ Profile location
        LEFT JOIN product_offers po
          ON po.product_id = p.id AND po.is_active = true AND po.is_deleted = false
          AND po.start_date <= now() AND (po.end_date IS NULL OR po.end_date >= now())
        WHERE p.is_active = true
          AND p.is_deleted = false
          AND (p_category_id IS NULL OR p.category_id = p_category_id)
          AND (p_search IS NULL OR p.name_en ILIKE '%' || p_search || '%')
        ORDER BY p.name_en ASC
      ) x
    )

  )
  INTO result;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_products_categories"("p_category_id" "uuid", "p_search" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_profile"() RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  -- profile fields
  v_full_name text;
  v_referral_code text;
  v_membership_id text;
  v_membership_type membership_type;
  v_membership_status membership_status;
  v_is_registered boolean; -- 🆕 Added variable
  v_membership_start_date date; -- 🆕 Added variable
  v_membership_end_date date;   -- 🆕 Added variable
  
  -- location fields 🆕
  v_location_id uuid;
  v_location_name text;
  v_location_address text;

  -- points summary
  v_available_points integer;
  v_lifetime_points integer;
  v_redeemed_points integer;
  v_lifetime_savings numeric(10,2);
BEGIN
  /*is blocked user check */
  PERFORM assert_not_blocked();

  /* -----------------------------
     1️⃣ Fetch profile data + location info
  ----------------------------- */
  SELECT
    p.full_name,
    p.referral_code,
    p.membership_id,
    p.membership_type,
    p.membership_status,
    p.is_registered, -- 🆕 Fetching from table
    p.membership_start_date, -- 🆕 Fetching from table
    p.membership_end_date,   -- 🆕 Fetching from table
    p.total_points,
    p.default_pickup_location_id,
    pl.name,
    pl.address
  INTO
    v_full_name,
    v_referral_code,
    v_membership_id,
    v_membership_type,
    v_membership_status,
    v_is_registered, -- 🆕 Mapping to variable
    v_membership_start_date, -- 🆕 Mapping to variable
    v_membership_end_date,   -- 🆕 Mapping to variable
    v_available_points,
    v_location_id,
    v_location_name,
    v_location_address
  FROM profiles p
  LEFT JOIN pickup_locations pl ON pl.id = p.default_pickup_location_id
  WHERE p.id = auth.uid();

  IF v_membership_id IS NULL THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  /* -----------------------------
     2️⃣ Lifetime earned points
  ----------------------------- */
  SELECT COALESCE(SUM(point), 0)
  INTO v_lifetime_points
  FROM point_transactions
  WHERE user_id = auth.uid()
    AND transaction_type IN (
      'purchase_earned',
      'weekly_bonus',
      'referral_bonus'
    );

  /* -----------------------------
     3️⃣ Redeemed points
  ----------------------------- */
  SELECT COALESCE(SUM(ABS(point)), 0)
  INTO v_redeemed_points
  FROM point_transactions
  WHERE user_id = auth.uid()
    AND transaction_type = 'redeemed_for_purchase';

  /* -----------------------------
     4️⃣ Savings (100 pts = 1 currency unit)
  ----------------------------- */
  v_lifetime_savings := (v_redeemed_points / 100.0);

  /* -----------------------------
     5️⃣ Return combined profile
  ----------------------------- */
  RETURN json_build_object(
    'profile', json_build_object(
      'full_name', v_full_name,
      'referral_code', v_referral_code,
      'membership_id', v_membership_id,
      'membership_type', v_membership_type,
      'membership_status', v_membership_status,
      'is_registered', v_is_registered, -- 🆕 Included in JSON
      'membership_start_date', v_membership_start_date, -- 🆕 Included in JSON
      'membership_end_date', v_membership_end_date,     -- 🆕 Included in JSON
      'default_location', json_build_object( -- 🆕 Enhanced location object
        'id', v_location_id,
        'name', v_location_name,
        'address', v_location_address
      )
    ),
    'points', json_build_object(
      'available_points', v_available_points,
      'lifetime_points', v_lifetime_points,
      'redeemed_points', v_redeemed_points,
      'lifetime_savings', v_lifetime_savings
    )
  );
END;$$;


ALTER FUNCTION "public"."get_profile"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_sales_report"("p_date_from" "date" DEFAULT NULL::"date", "p_date_to" "date" DEFAULT NULL::"date", "p_location_id" "uuid" DEFAULT NULL::"uuid", "p_status" "text" DEFAULT NULL::"text", "p_payment_method" "text" DEFAULT NULL::"text", "p_page" integer DEFAULT 1, "p_page_size" integer DEFAULT 20) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_offset     int  := (p_page - 1) * p_page_size;
  v_total      int;
  v_rows       jsonb;
  v_summary    jsonb;
BEGIN
  -- 🔒 Security Check
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  -- 1️⃣ Total count for pagination
  SELECT COUNT(*)
  INTO v_total
  FROM orders o
  WHERE (p_date_from    IS NULL OR o.created_at::date >= p_date_from)
    AND (p_date_to      IS NULL OR o.created_at::date <= p_date_to)
    AND (p_location_id  IS NULL OR o.pickup_location_id = p_location_id)
    AND (p_status       IS NULL OR o.status::text = p_status)
    AND (p_payment_method IS NULL OR o.payment_method::text = p_payment_method);

  -- 2️⃣ Row data (Detailed List)
  SELECT COALESCE(jsonb_agg(r), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      o.id                                          AS order_id,
      o.order_number,
      o.status,
      o.created_at,
      -- Customer Details
      p.full_name                                   AS customer_name,
      p.email                                       AS customer_email,
      p.membership_id,
      -- Location & Agent Details
      pl.name                                       AS location_name,
      ag.full_name                                  AS processed_by_agent, -- 🆕 Added for tracking
      -- Financials
      o.payment_method,
      o.subtotal_amount,
      o.tax_amount,
      o.total_amount,
      o.total_points_redeemed,
      -- Meta
      o.cancelled_by,
      o.rejected_reason
    FROM orders o
    JOIN profiles p        ON p.id  = o.user_id
    JOIN pickup_locations pl ON pl.id = o.pickup_location_id
    LEFT JOIN profiles ag  ON ag.id = o.processed_by_agent_id -- 🆕 Join for Agent Name
    WHERE (p_date_from     IS NULL OR o.created_at::date >= p_date_from)
      AND (p_date_to       IS NULL OR o.created_at::date <= p_date_to)
      AND (p_location_id   IS NULL OR o.pickup_location_id = p_location_id)
      AND (p_status        IS NULL OR o.status::text = p_status)
      AND (p_payment_method IS NULL OR o.payment_method::text = p_payment_method)
    ORDER BY o.created_at DESC
    LIMIT p_page_size OFFSET v_offset
  ) r;

  -- 3️⃣ Summary totals (Global for the filtered set)
  SELECT jsonb_build_object(
    'total_orders',          COUNT(*),
    'completed_count',       COUNT(*) FILTER (WHERE o.status = 'completed'),
    'revenue_total',         COALESCE(SUM(o.total_amount) FILTER (WHERE o.status = 'completed'), 0),
    'tax_total',             COALESCE(SUM(o.tax_amount)   FILTER (WHERE o.status = 'completed'), 0),
    'points_redeemed_total', COALESCE(SUM(o.total_points_redeemed), 0)
  )
  INTO v_summary
  FROM orders o
  WHERE (p_date_from     IS NULL OR o.created_at::date >= p_date_from)
    AND (p_date_to       IS NULL OR o.created_at::date <= p_date_to)
    AND (p_location_id   IS NULL OR o.pickup_location_id = p_location_id)
    AND (p_status        IS NULL OR o.status::text = p_status)
    AND (p_payment_method IS NULL OR o.payment_method::text = p_payment_method);

  -- 4️⃣ Return combined result
  RETURN jsonb_build_object(
    'data',        v_rows,
    'summary',     v_summary,
    'pagination',  jsonb_build_object(
      'total_records', v_total,
      'current_page',  p_page,
      'total_pages',   CEIL(v_total::numeric / p_page_size)
    )
  );
END;$$;


ALTER FUNCTION "public"."get_sales_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_status" "text", "p_payment_method" "text", "p_page" integer, "p_page_size" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_today_notifications"() RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  result jsonb;
BEGIN
  /* 1️⃣ Security: Ensure user is authenticated and not blocked */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  PERFORM assert_not_blocked();

  /* 2️⃣ Fetch notifications created TODAY for this user */
  SELECT COALESCE(
    jsonb_agg(x), 
    '[]'::jsonb
  )
  INTO result
  FROM (
    SELECT 
      id,
      event,
      message,
      order_id,
      image,
      prepay_plan_id,
      is_read,
      (user_id IS NULL) AS is_global,
      created_at
    FROM notifications
    WHERE
      (user_id = v_user_id OR user_id IS NULL) 
      AND is_deleted = false
      AND created_at::date = CURRENT_DATE  -- Filters for today only
    ORDER BY created_at DESC               -- Newest first
  ) x;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_today_notifications"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_user_order_detail"("p_order_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_order_status public.order_status;
  v_user_available_points integer;
  v_allowed_payment_methods public.payment_method[];
  v_points_needed integer;
  v_points_ratio numeric := 100.0; -- 100 points = 1 currency unit
  v_total_points_earned integer;
  result jsonb;
BEGIN
  /* 1️⃣ Security Check */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  /* 2️⃣ Pre-fetch Profile Points Reserve Balance */
  SELECT total_points INTO v_user_available_points 
  FROM public.profiles 
  WHERE id = v_user_id;

  /* 3️⃣ Calculate Total Points Earned for Active Items 🆕 */
  SELECT COALESCE(SUM(oi.points_earned_at_purchase * oi.quantity), 0) INTO v_total_points_earned
  FROM order_items oi
  WHERE oi.order_id = p_order_id 
    AND oi.removed_by_agent = false; -- 🛡️ Only sum points for items physically fulfilled

  /* 2️⃣ Fetch Order Detail (Ownership Check included in WHERE) */
  SELECT jsonb_build_object(
    'order', jsonb_build_object(
      'order_id', o.id,
      'order_number', o.order_number,
      'status', o.status,
      'payment_method', o.payment_method,
      'payment_status',o.payment_status,
      'subtotal_amount', o.subtotal_amount,
      'total_points_earned', v_total_points_earned,
      'tax_amount', o.tax_amount,
      'total_amount', o.total_amount,
      'total_points_redeemed', o.total_points_redeemed,
      'created_at', o.created_at,
      'cancelled_at', o.cancelled_at,
      'cancelled_by', o.cancelled_by,
      'rejected_reason', o.rejected_reason
    ),

    'pickup_location', jsonb_build_object(
      'pickup_location_id', pl.id,
      'name', pl.name,
      'address', pl.address
    ),

    'items', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'order_item_id', oi.id,
          'product_id', pr.id,
          'points_earned',oi.points_earned_at_purchase,
          'product_name_en', pr.name_en,
          'image_url', pr.image_url,
          'quantity', oi.quantity,
          'price_at_purchase', oi.price_at_purchase, 
          'item_tax_at_purchase', oi.tax_amount,
          'removed_by_agent', oi.removed_by_agent,
          'removal_reason', oi.removal_reason,
          'suggested_products', COALESCE((
            SELECT jsonb_agg(
              jsonb_build_object(
                'request_id', sub_oar.id,
                'item_id', sub_ai.id,
                'name_en', spr.name_en,
                'image_url', spr.image_url,
                'product_price', get_product_offer_price(spr.id, o.pickup_location_id),
                'quantity', sub_ai.suggested_quantity, 
                'status', sub_oar.status              
              ) ORDER BY sub_ai.created_at ASC
            )
            FROM order_alternative_requests sub_oar
            JOIN order_alternative_items sub_ai ON sub_ai.alternative_request_id = sub_oar.id -- 🆕 Joins the child rows pool
            JOIN products spr ON spr.id = sub_ai.product_id                                   -- 🆕 Joins products via child link
            WHERE sub_oar.order_item_id = oi.id
          ), '[]'::jsonb)
        )
        ORDER BY oi.created_at
      )
      FROM order_items oi
      JOIN products pr ON pr.id = oi.product_id
      WHERE oi.order_id = o.id
    ), '[]'::jsonb)

  )
  INTO result
  FROM orders o
  JOIN pickup_locations pl ON pl.id = o.pickup_location_id
  WHERE o.id = p_order_id 
    AND o.user_id = v_user_id; -- 👈 Critical ownership check

  /* 3️⃣ Validation */
  IF result IS NULL THEN
    RAISE EXCEPTION 'Order not found or unauthorized access';
  END IF;


  /* 5️⃣ Dynamically Inject Interactive Checkout Parameters */
  -- Extract status from our built document to see if billing controls are required
  v_order_status := (result->'order'->>'status')::public.order_status;

  IF v_order_status = 'confirmed_by_agent'::public.order_status THEN
    -- Extract checkout calculation elements safely
    v_points_needed := ((result->'order'->>'total_amount')::numeric * v_points_ratio)::integer;
    
    SELECT pl.allowed_payment_methods INTO v_allowed_payment_methods
    FROM public.orders o
    JOIN public.pickup_locations pl ON pl.id = o.pickup_location_id
    WHERE o.id = p_order_id;

    -- Inject the structured checkout data block into the final document response
    result := result || jsonb_build_object(
      'checkout_details', jsonb_build_object(
        'grand_total', (result->'order'->'total_amount'),
        'user_available_points', v_user_available_points,
        'points_needed_to_pay', v_points_needed,
        'can_pay_with_points', (v_user_available_points >= v_points_needed),
        'allowed_payment_methods', to_jsonb(v_allowed_payment_methods)
      )
    );
  ELSE
    -- If the state is not confirmed, attach a clean default to maintain a predictable API interface
    result := result || jsonb_build_object('checkout_details', NULL);
  END IF;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_user_order_detail"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_user_orders"("p_status" "public"."order_status" DEFAULT NULL::"public"."order_status") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  result jsonb;
BEGIN
  /* 1️⃣ Security Check */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  /* 2️⃣ Fetch user-specific orders */
  SELECT COALESCE(jsonb_agg(row_to_json(x)), '[]'::jsonb)
  INTO result
  FROM (
    SELECT
      o.id                AS order_id,
      o.order_number,
      o.status,
      o.payment_method,
      o.subtotal_amount,
      o.tax_amount,
      o.total_amount,
      o.total_points_redeemed,
      o.created_at,

      /* Item Count (Active items only) */
      (
        SELECT COUNT(*)
        FROM order_items oi
        WHERE oi.order_id = o.id
          AND oi.removed_by_agent = false
      ) AS item_count,

      /* 🆕 Action Required Logic (Suggestions to review) */
      EXISTS (
        SELECT 1 
        FROM order_alternative_requests oar 
        WHERE oar.order_id = o.id 
          AND oar.status = 'pending'
      ) AS has_pending_suggestions,

     (
        SELECT COUNT(id) 
        FROM order_alternative_requests oar 
        WHERE oar.order_id = o.id
          AND oar.status = 'pending'
      ) AS pending_suggestions_count,

      -- Pickup location details (So user knows where to go)
      pl.id               AS pickup_location_id,
      pl.name             AS pickup_location_name,
      pl.address          AS pickup_location_address

    FROM orders o
    JOIN pickup_locations pl ON pl.id = o.pickup_location_id

    WHERE o.user_id = v_user_id -- 👈 Strictly filter by authenticated user
      AND (p_status IS NULL OR o.status = p_status)

    ORDER BY o.created_at DESC
  ) x;

  RETURN result;
END;$$;


ALTER FUNCTION "public"."get_user_orders"("p_status" "public"."order_status") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_user_points_summary"() RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $_$
DECLARE
  v_available_points integer;
  v_lifetime_points integer;
  v_redeemed_points integer;
  v_lifetime_savings numeric(10,2);
BEGIN
  -- Available points (authoritative)
  SELECT total_points
  INTO v_available_points
  FROM profiles
  WHERE id = auth.uid();

  -- Lifetime earned points
  SELECT COALESCE(SUM(point), 0)
  INTO v_lifetime_points
  FROM point_transactions
  WHERE user_id = auth.uid()
    AND transaction_type IN (
      'purchase_earned',
      'weekly_bonus',
      'referral_bonus'
    );

  -- Redeemed points (absolute value)
  SELECT COALESCE(SUM(ABS(point)), 0)
  INTO v_redeemed_points
  FROM point_transactions
  WHERE user_id = auth.uid()
    AND transaction_type = 'redeemed_for_purchase';

  -- Savings calculation (100 pts = $1)
  v_lifetime_savings := (v_redeemed_points / 100.0);

  RETURN json_build_object(
    'available_points', v_available_points,
    'lifetime_points', v_lifetime_points,
    'redeemed_points', v_redeemed_points,
    'lifetime_savings', v_lifetime_savings
  );
END;
$_$;


ALTER FUNCTION "public"."get_user_points_summary"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_user_role"() RETURNS "text"
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public', 'auth'
    AS $$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid();
$$;


ALTER FUNCTION "public"."get_user_role"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_email_verification_update"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  IF (new.email_confirmed_at IS NOT DISTINCT FROM old.email_confirmed_at) THEN
    RETURN new;
  END IF;

  UPDATE public.profiles
  SET is_email_verified = (new.email_confirmed_at IS NOT NULL)
  WHERE id = new.id;
  
  RETURN new;
END;
$$;


ALTER FUNCTION "public"."handle_email_verification_update"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$BEGIN
  INSERT INTO public.profiles (
    id,
    role,
    membership_type,
    membership_status,
    total_points,
    phone
  )
  VALUES (
    NEW.id,
    'customer',
    'none',
    'pending_payment',
    0,
    NEW.phone
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_referral_completion_on_order"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
    -- 1. Manual check: Is the status changing to 'completed'?
    IF NEW.status = 'completed' AND (OLD.status IS DISTINCT FROM 'completed') THEN
        
        -- 2. Performance check: Does this user have a PENDING referral?
        -- If they don't, we exit immediately.
        IF EXISTS (
            SELECT 1 FROM public.referrals 
            WHERE referee_id = NEW.user_id 
            AND status = 'pending'
        ) THEN
            
            -- 3. Final check: Is this their FIRST completed order?
            IF (SELECT count(*) FROM public.orders 
                WHERE user_id = NEW.user_id 
                AND status = 'completed') = 1 THEN
                
                -- 4. Update the referral status
                UPDATE public.referrals
                SET 
                    status = 'completed',
                    updated_at = now()
                WHERE referee_id = NEW.user_id
                AND status = 'pending';
                
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."handle_referral_completion_on_order"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_admin"() RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public', 'auth'
    AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
END;
$$;


ALTER FUNCTION "public"."is_admin"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."is_admin"() IS 'Returns true if the current authenticated user has admin role.';



CREATE OR REPLACE FUNCTION "public"."is_blocked"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public', 'auth'
    AS $$
  SELECT blocked
  FROM public.profiles
  WHERE id = auth.uid();
$$;


ALTER FUNCTION "public"."is_blocked"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."mark_notification_as_read"("p_notification_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  /* 1️⃣ Security: Ensure user is authenticated */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  /* 2️⃣ Update ONLY if the notification belongs to this user */
  -- This condition (user_id = v_user_id) inherently prevents 
  -- updating global notifications where user_id is NULL.
  UPDATE notifications
  SET 
    is_read = true,
    updated_at = now()
  WHERE id = p_notification_id 
    AND user_id = v_user_id;

  /* 3️⃣ Optional: Check if the update actually happened */
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Notification not found or is a global announcement that cannot be marked as read by individuals.';
  END IF;
END;
$$;


ALTER FUNCTION "public"."mark_notification_as_read"("p_notification_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."modify_confirmed_order_payment_method"("p_order_id" "uuid", "p_new_payment_method" "public"."payment_method") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_order_status public.order_status;
  v_order_user_id uuid;
  v_allowed_methods "public"."payment_method"[];
BEGIN
  /* 1️⃣ Security & Authentication Check */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  /* 2️⃣ Fetch Order Context & Enforce Ownership */
  SELECT user_id, status 
  INTO v_order_user_id, v_order_status
  FROM orders WHERE id = p_order_id;

  IF v_order_user_id IS DISTINCT FROM v_user_id THEN
    RAISE EXCEPTION 'Access Denied: Cannot modify payment parameters on foreign invoices';
  END IF;

  /* 3️⃣ Strict State Verification */
  -- Restrict changes specifically to the 'confirmed_by_agent' stage as requested
  IF v_order_status IS DISTINCT FROM 'confirmed_by_agent'::public.order_status THEN
    RAISE EXCEPTION 'Invalid Operation: Payment methods can only be modified on orders currently confirmed by an agent (Current Status: %)', v_order_status::text;
  END IF;

  /* 4️⃣ Verify Target Location Compatibility Rules */
  SELECT pl.allowed_payment_methods INTO v_allowed_methods
  FROM pickup_locations pl
  JOIN orders o ON o.pickup_location_id = pl.id
  WHERE o.id = p_order_id;

  IF NOT (p_new_payment_method = ANY(v_allowed_methods)) THEN
    RAISE EXCEPTION 'Method Denied: The selected payment option is not accepted at this pickup location';
  END IF;

  /* 5️⃣ Atomically Update Strategy & Sync Totals */
  UPDATE orders 
  SET 
    payment_method = p_new_payment_method,
    updated_at = now()
  WHERE id = p_order_id;

  -- Refreshes subtotal, tax, and grand totals for the active order items
  PERFORM recalculate_order_total(p_order_id);

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Payment strategy successfully updated to ' || p_new_payment_method::text || ' for confirmed order.',
    'order_id', p_order_id,
    'new_payment_method', p_new_payment_method
  );
END;$$;


ALTER FUNCTION "public"."modify_confirmed_order_payment_method"("p_order_id" "uuid", "p_new_payment_method" "public"."payment_method") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."offer_notification_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'extensions'
    AS $_$DECLARE
    v_product_name text;
BEGIN
    -- 1️⃣ Securely fetch the product name using explicit schema
    SELECT name_en INTO v_product_name 
    FROM public.products 
    WHERE id = NEW.product_id;

    -- 2️⃣ Logic: Only notify if the offer is live and not deleted
    IF (NEW.is_active = true AND NEW.is_deleted = false) THEN
        INSERT INTO public.notifications (
            user_id,    -- NULL makes it global
            event,
            message,
            created_at
        )
        VALUES (
            NULL,
            'admin_announcement',
            'New Offer! Get ' || 
            CASE 
                WHEN NEW.offer_type = 'percentage' THEN NEW.offer_value || '%' 
                ELSE '$' || NEW.offer_value 
            END || 
            ' off on ' || v_product_name || '!',
            now()
        );
    END IF;

    RETURN NEW;
END;$_$;


ALTER FUNCTION "public"."offer_notification_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."order_points_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'auth'
    AS $$DECLARE
  v_earned INTEGER;
  v_payment_method TEXT;
  v_total_amount NUMERIC;
  v_redeemed_points INTEGER;
BEGIN
  -- 1️⃣ Fetch order details to check payment type
  SELECT 
    payment_method, 
    total_amount, 
    total_points_redeemed
  INTO 
    v_payment_method, 
    v_total_amount, 
    v_redeemed_points
  FROM orders 
  WHERE id = NEW.id;

  -- This prevents "point farming" where users spend points to get more points.
  IF v_payment_method = 'points' THEN
    RETURN NEW; 
  END IF;

  -- 3️⃣ Calculate potential earnings (Filtering out removed items) 🛡️
  SELECT COALESCE(SUM(points_earned_at_purchase * quantity), 0)
  INTO v_earned
  FROM order_items
  WHERE order_id = NEW.id
    AND removed_by_agent = false; -- 👈 Added this condition

  -- 4️⃣ Pro-rate earnings if it was a partial points payment
  -- (Optional: only if your system allows Split Payments)
  /*
  IF v_redeemed_points > 0 THEN
     v_earned := (v_earned * ( (v_total_amount - (v_redeemed_points/100)) / v_total_amount ))::int;
  END IF;
  */

  -- 5️⃣ Atomic Insert
  IF v_earned > 0 THEN
    PERFORM add_points(
      NEW.user_id,
      v_earned,
      'purchase_earned',
      NEW.id,
      'Points earned from Order #' || NEW.order_number
    );
  END IF;

  RETURN NEW;
END;$$;


ALTER FUNCTION "public"."order_points_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."orders_notification_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'auth', 'extensions'
    AS $$DECLARE
    v_agent_id uuid;
BEGIN

    -- 1️⃣ HANDLE INSERT (new order created with pending status)
    IF (TG_OP = 'INSERT' AND NEW.status = 'pending') THEN

        -- Notify Agents
        FOR v_agent_id IN 
            SELECT id FROM profiles 
            WHERE role = 'agent' 
            AND assigned_location_id = NEW.pickup_location_id
        LOOP
            PERFORM create_notification(
                v_agent_id,
                'new_order_for_agent',
                'A new order ' || NEW.order_number || ' is now pending for your location.',
                NEW.id,
                NULL
            );
        END LOOP;

        -- Notify Customer
        PERFORM create_notification(
            NEW.user_id,
            'order_placed', 
            'Your order ' || NEW.order_number || ' is now pending.',
            NEW.id,
            NULL
        );
    END IF;

    -- 2️⃣ STATUS UPDATES: Notify Customer
    IF (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status) THEN

    -- If the status moves to 'pending', notify the agents
        IF NEW.status = 'pending' THEN
            FOR v_agent_id IN 
                SELECT id FROM profiles 
                WHERE role = 'agent' 
                AND assigned_location_id = NEW.pickup_location_id
            LOOP
                PERFORM create_notification(
                    v_agent_id,
                    'new_order_for_agent',
                    'A new order ' || NEW.order_number || ' is now pending for your location.',
                    NEW.id,
                    NULL
                );
            END LOOP;

            -- Notify Customer that order is now being processed
            PERFORM create_notification(
                NEW.user_id,
                'order_placed', 
                'Your order ' || NEW.order_number || ' is now pending.',
                NEW.id,
                NULL
            );
        
        -- Order Confirmed
        ELSIF NEW.status = 'confirmed_by_agent' THEN
            PERFORM create_notification(
                NEW.user_id,
                'order_confirmed',
                'Your order ' || NEW.order_number || ' has been confirmed by the pickup location.',
                NEW.id,
                NULL
            );

        -- Order Rejected
        ELSIF NEW.status = 'rejected' THEN
            PERFORM create_notification(
                NEW.user_id,
                'order_rejected',
                'Your order ' || NEW.order_number || ' was rejected. Reason: ' || COALESCE(NEW.rejected_reason, 'No reason provided.'),
                NEW.id,
                NULL
            );

        -- Order Completed
        ELSIF NEW.status = 'completed' THEN
            PERFORM create_notification(
                NEW.user_id,
                'order_completed',
                'Your order ' || NEW.order_number || ' is ready for pickup/completed.',
                NEW.id,
                NULL
            );

        -- Order Cancelled
        ELSIF NEW.status = 'cancelled' THEN
            PERFORM create_notification(
                NEW.user_id,
                'order_cancelled',
                'Your order ' || NEW.order_number || ' has been cancelled.',
                NEW.id,
                NULL
            );
        END IF;
    END IF;

    RETURN NEW;
END;$$;


ALTER FUNCTION "public"."orders_notification_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."pay_confirmed_order_with_points"("p_order_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_order_status public.order_status;
  v_order_user_id uuid;
  v_payment_method public.payment_method;
  v_total_amount numeric(10,2);
  v_points_needed integer;
  v_user_current_points integer;
  v_points_to_cash_ratio numeric := 100.0;
BEGIN
  /* 1️⃣ Security & Authentication Enforcement */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  /* 2️⃣ Fetch Order Context & Enforce Strict Ownership */
  SELECT user_id, status, payment_method, total_amount
  INTO v_order_user_id, v_order_status, v_payment_method, v_total_amount
  FROM orders WHERE id = p_order_id
  FOR UPDATE; -- Lock row to prevent race conditions during settlement

  IF v_order_user_id IS DISTINCT FROM v_user_id THEN
    RAISE EXCEPTION 'Access Denied: Invoices must be settled by the primary account holder';
  END IF;

  /* 3️⃣ Workflow State & Strategy Constraints */
  IF v_order_status IS DISTINCT FROM 'confirmed_by_agent'::public.order_status THEN
    RAISE EXCEPTION 'State Error: Point payments can only be processed on orders confirmed by an agent (Current Status: %)', v_order_status::text;
  END IF;

  IF v_payment_method IS DISTINCT FROM 'points'::public.payment_method THEN
    RAISE EXCEPTION 'Strategy Error: This action is exclusive to point-based checkout options. Current method is %', v_payment_method::text;
  END IF;

  /* 4️⃣ Mathematical Validation of Wallet Reserves */
  v_points_needed := (v_total_amount * v_points_to_cash_ratio)::integer;
  
  SELECT COALESCE(total_points, 0) INTO v_user_current_points 
  FROM profiles WHERE id = v_user_id 
  FOR UPDATE; -- Lock profile balance to avoid double-spend states

  IF v_user_current_points < v_points_needed THEN
    RAISE EXCEPTION 'ERR_INSUFFICIENT_POINTS: Your balance of % points is inadequate for this % points transaction', 
      v_user_current_points, v_points_needed;
  END IF;

  /* 5️⃣ Atomic Balance Reduction & Core Ledger Entry */
  UPDATE profiles 
  SET total_points = total_points - v_points_needed
  WHERE id = v_user_id;

  INSERT INTO point_transactions (
    user_id,
    point,
    transaction_type,
    related_order_id,
    description
  )
  VALUES (
    v_user_id,
    -v_points_needed,
    'redeemed_for_purchase',
    p_order_id,
    'Points deducted at final confirmation layout'
  );

  /* 6️⃣ Finalize Order Data Lines */
  -- Update the order to show points are officially captured
  UPDATE orders 
  SET 
    total_points_redeemed = v_points_needed,
    updated_at = now()
  WHERE id = p_order_id;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Order total successfully covered and paid via points balance.',
    'order_id', p_order_id,
    'points_deducted', v_points_needed,
    'remaining_balance', v_user_current_points - v_points_needed
  );
END;$$;


ALTER FUNCTION "public"."pay_confirmed_order_with_points"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."place_order"() RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  v_subtotal numeric(10,2);
  v_total_tax numeric(10,2);
  v_grand_total numeric(10,2);
  v_order_id uuid;
  v_order_number text;
  v_insufficient_item RECORD;
  r RECORD;
BEGIN
  /* ----------------------------------------
     0️⃣ Initial Checks (Auth, Blocked, Location)
  ---------------------------------------- */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING HINT = 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  -- 🛡️ NEW: Membership & Location lockdown logic
  IF NOT EXISTS (
    SELECT 1 
    FROM profiles p
    WHERE p.id = v_user_id 
      AND p.membership_status = 'active'
  ) THEN
    RAISE EXCEPTION 'You must have an active membership .' 
      USING HINT = 'You must have an active membership .';
  END IF;

  -- Fetch the strict default location, points from the profile
  SELECT 
    p.default_pickup_location_id
  INTO 
    v_default_location_id
  FROM profiles p
  JOIN pickup_locations pl ON pl.id = p.default_pickup_location_id
  WHERE p.id = v_user_id;

  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'Please select a pickup location in your profile before placing an order.'
      USING HINT = 'Please select a pickup location in your profile before placing an order.';
  END IF;

/* ----------------------------------------
     1️⃣ Updated Stock Validation (Pre-order check)
  ---------------------------------------- */
  SELECT 
    p.name_en, 
    ci.quantity as requested, 
    COALESCE(pi.stock_quantity, 0) as available,
    pi.stock_mode
  INTO v_insufficient_item
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  LEFT JOIN product_inventory pi 
    ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id
  WHERE ci.user_id = v_user_id
    AND (
      -- Block if explicitly set to out_stock
      pi.stock_mode = 'out_stock' 
      OR 
      -- Block if tracked and quantity is insufficient
      (pi.stock_mode = 'tracked' AND (pi.stock_quantity IS NULL OR pi.stock_quantity < ci.quantity))
      OR
      -- Block if product is not even listed for this location
      pi.stock_mode IS NULL
    )
  LIMIT 1;

  IF v_insufficient_item.name_en IS NOT NULL THEN
    RAISE EXCEPTION 'ERR_STOCK_INSUFFICIENT' 
      USING HINT = CASE 
        WHEN v_insufficient_item.stock_mode = 'out_stock' 
          THEN v_insufficient_item.name_en || ' is currently out of stock at this location.'
        WHEN v_insufficient_item.stock_mode IS NULL
          THEN v_insufficient_item.name_en || ' is not available at this pickup point.'
        ELSE 'Only ' || v_insufficient_item.available || ' units available for ' || v_insufficient_item.name_en
      END;
  END IF;

  /* ----------------------------------------
     2️⃣ Validate cart is not empty
  ---------------------------------------- */
  IF NOT EXISTS (
    SELECT 1 FROM cart_items WHERE user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Cart is empty'
      USING HINT = 'Cart is empty';
  END IF;

  /* ----------------------------------------
     2️⃣ Calculate Totals & Point Requirement 🆕
  ---------------------------------------- */
  SELECT 
    COALESCE(SUM(get_product_offer_price(p.id,v_default_location_id) * ci.quantity), 0),
    COALESCE(SUM(ROUND((get_product_offer_price(p.id,v_default_location_id) * ci.quantity) * (COALESCE(t.percentage, 0) / 100), 2)), 0)
  INTO v_subtotal, v_total_tax
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  LEFT JOIN taxes t ON t.id = p.tax_id
  WHERE ci.user_id = v_user_id AND p.is_active = true AND p.is_deleted = false;

  v_grand_total := v_subtotal + v_total_tax;
  

  /* ----------------------------------------
     3️⃣ Create order record
  ---------------------------------------- */
  INSERT INTO orders (
    user_id,
    pickup_location_id, -- ✅ Strictly using profile location
    status
  )
  VALUES (
    v_user_id,
    v_default_location_id,
    'pending'
  )
  RETURNING id, order_number
  INTO v_order_id, v_order_number;

  /* ----------------------------------------
     4️⃣ Move cart_items → order_items
  ---------------------------------------- */
  FOR r IN
    SELECT
      ci.product_id,
      ci.quantity,
      get_product_offer_price(p.id,v_default_location_id) AS final_price,
      COALESCE(pi.points_earned, 0) as location_points,
      COALESCE(t.percentage, 0) AS tax_rate
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    INNER JOIN product_inventory pi ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id
    LEFT JOIN taxes t ON t.id = p.tax_id
    WHERE ci.user_id = v_user_id
      AND p.is_active = true
      AND p.is_deleted = false
  LOOP
    INSERT INTO order_items (
      order_id,
      product_id,
      quantity,
      price_at_purchase,
      points_earned_at_purchase,
      tax_amount
    )
    VALUES (
      v_order_id,
      r.product_id,
      r.quantity,
      r.final_price,
      r.location_points,
      ROUND((r.final_price * r.quantity) * (r.tax_rate / 100), 2)
    );
  END LOOP;

  /* ----------------------------------------
     5️⃣ Finalize Order
  ---------------------------------------- */
  -- Calculate totals, tax, and grand total based on the newly inserted items
  PERFORM recalculate_order_total(v_order_id);

  /* Clear cart */
  DELETE FROM cart_items WHERE user_id = v_user_id;

  /* ----------------------------------------
     6️⃣ Return response
  ---------------------------------------- */
  RETURN jsonb_build_object(
    'success', true,
    'message', 'Order placed successfully',
    'order_id', v_order_id,
    'order_number', v_order_number
  );
END;$$;


ALTER FUNCTION "public"."place_order"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."place_order_old"("p_payment_method" "public"."payment_method") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  v_allowed_methods "public"."payment_method"[];
  v_subtotal numeric(10,2);
  v_total_tax numeric(10,2);
  v_grand_total numeric(10,2);
  v_points_needed integer;
  v_order_id uuid;
  v_order_number text;
  v_insufficient_item RECORD;
  r RECORD;
BEGIN
  /* ----------------------------------------
     0️⃣ Initial Checks (Auth, Blocked, Location)
  ---------------------------------------- */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING HINT = 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  -- 🛡️ NEW: Membership & Location lockdown logic
  IF NOT EXISTS (
    SELECT 1 
    FROM profiles p
    WHERE p.id = v_user_id 
      AND p.membership_status = 'active'
  ) THEN
    RAISE EXCEPTION 'You must have an active membership .' 
      USING HINT = 'You must have an active membership .';
  END IF;

  -- Fetch the strict default location, points from the profile
  SELECT 
    p.default_pickup_location_id, 
    pl.allowed_payment_methods
  INTO 
    v_default_location_id, 
    v_allowed_methods
  FROM profiles p
  JOIN pickup_locations pl ON pl.id = p.default_pickup_location_id
  WHERE p.id = v_user_id;

  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'Please select a pickup location in your profile before placing an order.'
      USING HINT = 'Please select a pickup location in your profile before placing an order.';
  END IF;

  /* ----------------------------------------
     🆕 Payment Method Validation Logic
  ---------------------------------------- */
  IF NOT (p_payment_method = ANY(v_allowed_methods)) THEN
    RAISE EXCEPTION 'PAYMENT_METHOD_NOT_ALLOWED'
      USING HINT = 'The selected payment method is not accepted at this location.';
  END IF;

/* ----------------------------------------
     1️⃣ Updated Stock Validation (Pre-order check)
  ---------------------------------------- */
  SELECT 
    p.name_en, 
    ci.quantity as requested, 
    COALESCE(pi.stock_quantity, 0) as available,
    pi.stock_mode
  INTO v_insufficient_item
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  LEFT JOIN product_inventory pi 
    ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id
  WHERE ci.user_id = v_user_id
    AND (
      -- Block if explicitly set to out_stock
      pi.stock_mode = 'out_stock' 
      OR 
      -- Block if tracked and quantity is insufficient
      (pi.stock_mode = 'tracked' AND (pi.stock_quantity IS NULL OR pi.stock_quantity < ci.quantity))
      OR
      -- Block if product is not even listed for this location
      pi.stock_mode IS NULL
    )
  LIMIT 1;

  IF v_insufficient_item.name_en IS NOT NULL THEN
    RAISE EXCEPTION 'ERR_STOCK_INSUFFICIENT' 
      USING HINT = CASE 
        WHEN v_insufficient_item.stock_mode = 'out_stock' 
          THEN v_insufficient_item.name_en || ' is currently out of stock at this location.'
        WHEN v_insufficient_item.stock_mode IS NULL
          THEN v_insufficient_item.name_en || ' is not available at this pickup point.'
        ELSE 'Only ' || v_insufficient_item.available || ' units available for ' || v_insufficient_item.name_en
      END;
  END IF;

  /* ----------------------------------------
     2️⃣ Validate cart is not empty
  ---------------------------------------- */
  IF NOT EXISTS (
    SELECT 1 FROM cart_items WHERE user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Cart is empty'
      USING HINT = 'Cart is empty';
  END IF;

  /* ----------------------------------------
     2️⃣ Calculate Totals & Point Requirement 🆕
  ---------------------------------------- */
  SELECT 
    COALESCE(SUM(get_product_offer_price(p.id,v_default_location_id) * ci.quantity), 0),
    COALESCE(SUM(ROUND((get_product_offer_price(p.id,v_default_location_id) * ci.quantity) * (COALESCE(t.percentage, 0) / 100), 2)), 0)
  INTO v_subtotal, v_total_tax
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  LEFT JOIN taxes t ON t.id = p.tax_id
  WHERE ci.user_id = v_user_id AND p.is_active = true AND p.is_deleted = false;

  v_grand_total := v_subtotal + v_total_tax;
  

  /* ----------------------------------------
     3️⃣ Create order record
  ---------------------------------------- */
  INSERT INTO orders (
    user_id,
    pickup_location_id, -- ✅ Strictly using profile location
    payment_method,
    status
  )
  VALUES (
    v_user_id,
    v_default_location_id,
    p_payment_method,
    'pending'
  )
  RETURNING id, order_number
  INTO v_order_id, v_order_number;

  /* ----------------------------------------
     4️⃣ Move cart_items → order_items
  ---------------------------------------- */
  FOR r IN
    SELECT
      ci.product_id,
      ci.quantity,
      get_product_offer_price(p.id,v_default_location_id) AS final_price,
      COALESCE(pi.points_earned, 0) as location_points,
      COALESCE(t.percentage, 0) AS tax_rate
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    INNER JOIN product_inventory pi ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id
    LEFT JOIN taxes t ON t.id = p.tax_id
    WHERE ci.user_id = v_user_id
      AND p.is_active = true
      AND p.is_deleted = false
  LOOP
    INSERT INTO order_items (
      order_id,
      product_id,
      quantity,
      price_at_purchase,
      points_earned_at_purchase,
      tax_amount
    )
    VALUES (
      v_order_id,
      r.product_id,
      r.quantity,
      r.final_price,
      r.location_points,
      ROUND((r.final_price * r.quantity) * (r.tax_rate / 100), 2)
    );
  END LOOP;

  /* ----------------------------------------
     5️⃣ Finalize Order
  ---------------------------------------- */
  -- Calculate totals, tax, and grand total based on the newly inserted items
  PERFORM recalculate_order_total(v_order_id);

  /* Clear cart */
  DELETE FROM cart_items WHERE user_id = v_user_id;

  /* ----------------------------------------
     6️⃣ Return response
  ---------------------------------------- */
  RETURN jsonb_build_object(
    'success', true,
    'message', 'Order placed successfully',
    'order_id', v_order_id,
    'order_number', v_order_number
  );
END;$$;


ALTER FUNCTION "public"."place_order_old"("p_payment_method" "public"."payment_method") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."prepay_notifications_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'extensions'
    AS $$

BEGIN
  -- Prepay joined
  IF TG_OP = 'INSERT' THEN
    PERFORM create_notification(
      NEW.user_id,
      'prepay_joined',
      'You have successfully joined the prepay plan.',
      NULL,
      NEW.id
    );
  END IF;

  -- Prepay cancelled
  IF TG_OP = 'UPDATE'
     AND NEW.status = 'cancelled'
     AND OLD.status IS DISTINCT FROM NEW.status THEN

    PERFORM create_notification(
      NEW.user_id,
      'prepay_cancelled',
      'Your prepay plan has been cancelled.',
      NULL,
      NEW.id
    );
  END IF;

  RETURN NEW;
END;

$$;


ALTER FUNCTION "public"."prepay_notifications_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."process_order_cash_pickup_notification"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$DECLARE
  v_agent_id uuid;
  v_order_msg text;
BEGIN
  -- 🛡️ Guard: Only execute if the payment method actively changed to cash_at_pickup
  IF NEW.payment_method = 'cash_at_pickup'::public.payment_method 
     AND NEW.payment_status = 'initiated'::public.payment_status
     AND (OLD.payment_method IS DISTINCT FROM NEW.payment_method OR OLD.payment_status IS DISTINCT FROM NEW.payment_status)
  THEN
      v_order_msg := 'Order #' || NEW.order_number || ' is marked for Cash at Pickup. Please collect payment at the counter upon collection.';

      -- Notify all operational agents at this specific pickup branch point
      FOR v_agent_id IN 
          SELECT id FROM public.profiles 
          WHERE role = 'agent' 
            AND assigned_location_id = NEW.pickup_location_id
            AND is_deleted = false
      LOOP
          PERFORM public.create_notification(
              v_agent_id,
              'order_cash_at_pickup'::public.notification_event,
              v_order_msg,
              NEW.id,
              NULL
          );
      END LOOP;
  END IF;

  RETURN NEW;
END;$$;


ALTER FUNCTION "public"."process_order_cash_pickup_notification"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."process_order_payment_success_notification"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$DECLARE
  v_agent_id uuid;
  v_order_msg text;
BEGIN
  -- 🛡️ Guard: Trigger strictly when an upfront digital payment strategy successfully captures funds
  IF NEW.payment_method IN ('card'::public.payment_method, 'points'::public.payment_method)
     AND NEW.payment_status = 'success'::public.payment_status
     AND (OLD.payment_status IS DISTINCT FROM NEW.payment_status)
  THEN
      IF NEW.payment_method = 'card' THEN
          v_order_msg := 'Order #' || NEW.order_number || ' has been fully paid via Card. Verification clear for operational fulfillment.';
      ELSE
          v_order_msg := 'Order #' || NEW.order_number || ' has been fully paid via Points (' || COALESCE(NEW.total_points_redeemed, 0) || ' pts debited). Verification clear for operational fulfillment.';
      END IF;

      -- 🎯 CORRECTED: Directs the payment success alert to AGENTS instead of the customer
      FOR v_agent_id IN 
          SELECT id FROM public.profiles 
          WHERE role = 'agent' 
            AND assigned_location_id = NEW.pickup_location_id
            AND is_deleted = false
      LOOP
          PERFORM public.create_notification(
              v_agent_id,
              'order_payment_success'::public.notification_event,
              v_order_msg,
              NEW.id,
              NULL
          );
      END LOOP;
  END IF;

  RETURN NEW;
END;$$;


ALTER FUNCTION "public"."process_order_payment_success_notification"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."process_weekly_prepay_bonus"() RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $_$
declare
  r record;
  base_points integer;
  bonus_points integer;
  total_points integer;
begin
  for r in
    select
      pp.id,
      pp.amount,
      pp.deposit_date,
      p.user_id
    from prepay_payments pp
    join prepay_plans p on p.id = pp.prepay_plan_id
    where pp.points_credited = false
      and pp.status = 'success'
      and pp.deposit_date <= current_date - interval '4 days'
      and p.status = 'active'
    for update skip locked
  loop
    -- Base points: $1 = 100 points
    base_points := (r.amount * 100)::int;

    -- Bonus: 10%
    bonus_points := (base_points * 0.10)::int;

    total_points := base_points + bonus_points;

    -- Credit points
    perform add_points(
      r.user_id,
      total_points,
      'weekly_bonus',
      null,
      'Weekly prepay deposit bonus'
    );

    -- Mark payment as credited
    update prepay_payments
    set
      points_credited = true,
      points_credited_at = now(),
      updated_at = now()
    where id = r.id;
  end loop;
end;
$_$;


ALTER FUNCTION "public"."process_weekly_prepay_bonus"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."promote_user_to_agent"("p_user_id" "uuid", "p_location_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  -- ⚠️ ADMIN CHECK REMOVED FOR TESTING PURPOSES
  -- DO NOT USE THIS VERSION IN PRODUCTION

  -- Validate pickup location
  IF NOT EXISTS (
    SELECT 1
    FROM pickup_locations
    WHERE id = p_location_id
  ) THEN
    RAISE EXCEPTION 'Invalid pickup location';
  END IF;

  -- Promote user to agent
  UPDATE profiles
  SET
    role = 'agent',
    assigned_location_id = p_location_id
  WHERE id = p_user_id;

  -- Ensure user exists
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;
END;
$$;


ALTER FUNCTION "public"."promote_user_to_agent"("p_user_id" "uuid", "p_location_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recalculate_order_total"("p_order_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  -- 1️⃣ Original Variable Names Preserved
  v_subtotal numeric(10,2);
  v_total_tax numeric(10,2);
  v_total_amount numeric(10,2);
BEGIN
  /* -----------------------------------------------------------
     STEP 1: Sum up the active values from order_items
  ----------------------------------------------------------- */
  SELECT 
    COALESCE(SUM(oi.price_at_purchase * oi.quantity), 0),
    COALESCE(SUM(oi.tax_amount), 0)
  INTO v_subtotal, v_total_tax
  FROM order_items oi
  WHERE oi.order_id = p_order_id
    AND oi.removed_by_agent = false;

  v_total_amount := v_subtotal + v_total_tax;

  /* -----------------------------------------------------------
     STEP 4: Final Table Update
  ----------------------------------------------------------- */
  UPDATE orders
  SET
    subtotal_amount = v_subtotal,
    tax_amount = v_total_tax,
    total_amount = v_total_amount,
    updated_at = now()
  WHERE id = p_order_id;

END;$$;


ALTER FUNCTION "public"."recalculate_order_total"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."referral_bonus_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'auth'
    AS $$BEGIN
  -- Only award points when the referral status flips to 'completed'
  -- IF NEW.status = 'completed' THEN
  --   -- Use the explicit schema prefix for the add_points utility
  --   PERFORM public.add_points(
  --     NEW.referrer_id,
  --     NEW.bonus_points_awarded,
  --     'referral_bonus',
  --     NULL,
  --     'Referral bonus awarded'
  --   );
  -- END IF;

    -- Only award points when the referral status flips to 'completed'
  IF NEW.status = 'completed' AND OLD.status = 'pending' THEN
    -- 1. Award points to the Referrer
    IF NEW.bonus_points_awarded > 0 THEN
      PERFORM public.add_points(
        NEW.referrer_id,
        NEW.bonus_points_awarded,
        'referral_bonus',
        NULL,
        'Referral bonus awarded for inviting a friend'
      );
    END IF;

    -- 2. Award points to the Referee (New User)
    IF NEW.referee_bonus_points_awarded > 0 THEN
      PERFORM public.add_points(
        NEW.referee_id,
        NEW.referee_bonus_points_awarded,
        'referral_bonus',
        NULL,
        'Referral bonus awarded for using a referral code'
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;$$;


ALTER FUNCTION "public"."referral_bonus_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."referral_notifications_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'extensions'
    AS $$
DECLARE
    v_referee_name text;
    v_msg text; 
BEGIN
    -- 1️⃣ Fetch the name of the friend who just signed up
    -- Explicitly using public.profiles
    SELECT full_name INTO v_referee_name 
    FROM public.profiles 
    WHERE id = NEW.referee_id;

    -- 2️⃣ SCENARIO: New Registration (Initial Sign-up)
    IF (TG_OP = 'INSERT') THEN
        IF NEW.referrer_id IS NOT NULL THEN
            v_msg := v_referee_name || ' just joined using your referral code! Reward pending their first order.';
            
            PERFORM public.create_notification(
                NEW.referrer_id,
                'referral_joined',
                v_msg,
                NULL,
                NULL
            );
        END IF;
    END IF;

    -- 3️⃣ SCENARIO: Referral Reward (First Order Completed)
    IF (TG_OP = 'UPDATE') THEN
        -- Only notify if the status actually flips from pending to completed
        IF NEW.status = 'completed' AND OLD.status = 'pending' THEN
            v_msg := 'Success! ' || v_referee_name || ' completed their first order. Bonus points added!';
            
            PERFORM public.create_notification(
                NEW.referrer_id,
                'referral_completed',
                v_msg,
                NULL,
                NULL
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."referral_notifications_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."register_customer_v2"("p_first_name" "text", "p_last_name" "text", "p_gender" "public"."gender_type", "p_email" "text", "p_nationality" "text", "p_state" "text", "p_city" "text", "p_address" "text", "p_postal_code" "text", "p_location_id" "uuid", "p_referral_code" "text" DEFAULT NULL::"text", "p_coupon_code" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $_$DECLARE
    v_user_id uuid := auth.uid();
    v_referrer_id uuid;
    v_registration_fee numeric;
    v_promo_successful boolean := false;
    v_start_date date := (now() AT TIME ZONE 'utc')::date;
    v_end_date date := (now() AT TIME ZONE 'utc' + INTERVAL '12 months')::date;
    v_is_already_registered boolean; -- 🆕
    v_result jsonb;
    v_referral_bonus integer;
    v_referee_bonus integer;
BEGIN
    -- 1. Security Check
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- 2. Check if already registered 🆕
    SELECT is_registered INTO v_is_already_registered 
    FROM public.profiles WHERE id = v_user_id;

    IF v_is_already_registered = true THEN
        RAISE EXCEPTION 'User is already registered.';
    END IF;

    -- 2. Form Validation Block 🆕
    IF trim(p_first_name) = '' OR trim(p_last_name) = '' THEN
        RAISE EXCEPTION 'First and last name are required.';
    END IF;

    IF p_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'Invalid email format.';
    END IF;

    IF length(trim(p_postal_code)) < 3 THEN
        RAISE EXCEPTION 'Postal code is too short.';
    END IF;

    IF trim(p_address) = '' THEN
        RAISE EXCEPTION 'Street address is required.';
    END IF;

    /* -----------------------------------------------------------
       3️⃣ NEW: Strict Referral Code Existence Check
    ----------------------------------------------------------- */
    IF p_referral_code IS NOT NULL AND trim(p_referral_code) <> '' THEN
        SELECT id INTO v_referrer_id 
        FROM public.profiles 
        WHERE referral_code = trim(p_referral_code) AND id <> v_user_id;

        -- If a code was supplied but no matching referrer was found, fail fast
        IF v_referrer_id IS NULL THEN
            RAISE EXCEPTION 'The referral code entered is invalid or does not exist.'
            USING 
                DETAIL = 'REFERRAL_CODE_INVALID',
                HINT = 'Please check the spelling of your friend''s code or leave it blank.',
                ERRCODE = 'P0002'; -- Distinct custom error code for client-side handling
        END IF;
    END IF;

    -- 2. Atomic Coupon Validation (Single-Row Logic) 🚀
    IF p_coupon_code IS NOT NULL AND p_coupon_code <> '' THEN
        UPDATE public.membership_coupon
        SET promo_current_usage = promo_current_usage + 1,
            updated_at = now()
        WHERE id = 1 
          AND promo_code = p_coupon_code 
          AND promo_is_active = true 
          AND promo_current_usage < promo_max_usage
        RETURNING true INTO v_promo_successful;

        -- CRITICAL: If a code was entered but the update didn't happen, stop everything.
        IF v_promo_successful IS NOT TRUE THEN
            RAISE EXCEPTION 'Invalid coupon code or promotion limit reached.'
            USING 
                DETAIL = 'COUPON_INVALID',
                HINT = 'Please check the code or leave it blank to pay full price.',
                ERRCODE = 'P0001'; -- Custom error code for your React app
        END IF;
    END IF;


    -- 3. Get Fee from Global Membership Config
    SELECT membership_fee INTO v_registration_fee
    FROM membership_config
    WHERE id = 1;

    IF v_registration_fee IS NULL THEN
        RAISE EXCEPTION 'Invalid or inactive pickup location selected';
    END IF;

    -- 4. Upsert Profile
    INSERT INTO public.profiles (
        id, full_name, first_name, last_name, gender, email, 
        nationality, state, city, address, postal_code, 
        default_pickup_location_id,
        is_registered,
        -- Apply Active Status immediately if Promo was used
        membership_type,
        membership_status,
        membership_start_date,
        membership_end_date,
        updated_at
    )
    VALUES (
        v_user_id,trim(p_first_name) || ' ' || trim(p_last_name), p_first_name, p_last_name, p_gender, p_email, 
        p_nationality, p_state, p_city, p_address, p_postal_code,
        p_location_id,
        true,
        CASE WHEN v_promo_successful THEN 'regular'::public.membership_type ELSE 'none'::public.membership_type END,
        CASE WHEN v_promo_successful THEN 'active'::public.membership_status ELSE 'pending_payment'::public.membership_status END,
        CASE WHEN v_promo_successful THEN v_start_date ELSE NULL END,
        CASE WHEN v_promo_successful THEN v_end_date ELSE NULL END,
        now()
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        gender = EXCLUDED.gender,
        email = EXCLUDED.email,
        nationality = EXCLUDED.nationality,
        state = EXCLUDED.state,
        city = EXCLUDED.city,
        address = EXCLUDED.address,
        postal_code = EXCLUDED.postal_code,
        default_pickup_location_id = EXCLUDED.default_pickup_location_id,
        is_registered = EXCLUDED.is_registered, 
        membership_type = EXCLUDED.membership_type,
        membership_status = EXCLUDED.membership_status,
        membership_start_date = EXCLUDED.membership_start_date,
        membership_end_date = EXCLUDED.membership_end_date,
        updated_at = now();

    -- 5. Membership Payments Ledger (Differentiated) 💳
    IF v_promo_successful THEN
        -- Successful Free Entry
        INSERT INTO public.membership_payments (
            user_id, amount, status, 
            payment_source, membership_from, membership_to, updated_at
        )
        VALUES (
            v_user_id, 0.00, 'success', 
            'coupon', v_start_date, v_end_date, now()
        );
    ELSE
        -- Standard Flow Entry
        IF NOT EXISTS (SELECT 1 FROM public.membership_payments WHERE user_id = v_user_id) THEN
            INSERT INTO public.membership_payments (
                user_id, amount, status, 
                payment_source
            )
            VALUES (
                v_user_id, v_registration_fee, 'initiated', 
                'stripe'
            );
        END IF;
    END IF;

    -- 6. Referral Logic
    IF p_referral_code IS NOT NULL AND p_referral_code <> '' THEN
        SELECT id INTO v_referrer_id 
        FROM profiles 
        WHERE referral_code = p_referral_code AND id <> v_user_id;

        IF v_referrer_id IS NOT NULL THEN
            -- Fetch bonus points from config (both referrer and referee)
            SELECT referral_bonus_points, referee_bonus_points 
            INTO v_referral_bonus, v_referee_bonus
            FROM public.referral_config 
            WHERE id = 1;

            INSERT INTO public.referrals (referrer_id, referee_id, status, bonus_points_awarded, referee_bonus_points_awarded)
            VALUES (v_referrer_id, v_user_id, 'pending', COALESCE(v_referral_bonus, 0), COALESCE(v_referee_bonus, 0))
            ON CONFLICT (referrer_id, referee_id) DO NOTHING;
        END IF;
    END IF;

    -- 7. Response
    SELECT jsonb_build_object(
        'status', 'success',
        'promo_applied', v_promo_successful,
        'message', CASE 
            WHEN v_promo_successful THEN 'Free membership activated!' 
            ELSE 'User registered. Please proceed to payment.' 
        END,
        'registration_fee', CASE WHEN v_promo_successful THEN 0 ELSE v_registration_fee END
    ) INTO v_result;

    RETURN v_result;
END;$_$;


ALTER FUNCTION "public"."register_customer_v2"("p_first_name" "text", "p_last_name" "text", "p_gender" "public"."gender_type", "p_email" "text", "p_nationality" "text", "p_state" "text", "p_city" "text", "p_address" "text", "p_postal_code" "text", "p_location_id" "uuid", "p_referral_code" "text", "p_coupon_code" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."resolve_alternative_product"("p_request_id" "uuid", "p_action" "text", "p_chosen_item_id" "uuid" DEFAULT NULL::"uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_order_id uuid;
  v_order_item_id uuid;
  v_order_num text;
  v_requesting_agent_id uuid;
  v_prod_id uuid;
  v_qty int;
  v_loc_id uuid;
  v_stock int;
  v_stock_mode text;
  v_prod_name text;
  v_msg text;
BEGIN
  PERFORM public.assert_not_blocked();
  IF p_action NOT IN ('accept', 'reject') THEN RAISE EXCEPTION 'Invalid action strategy'; END IF;

  /* 1️⃣ Pull Context Mappings and Validate Customer Account Ownership */
  SELECT ar.order_id, ar.order_item_id, o.order_number, ar.requested_by, o.pickup_location_id
  INTO v_order_id, v_order_item_id, v_order_num, v_requesting_agent_id, v_loc_id
  FROM public.order_alternative_requests ar
  JOIN public.orders o ON o.id = ar.order_id
  WHERE ar.id = p_request_id AND ar.status = 'pending' AND o.user_id = auth.uid();

  IF v_order_id IS NULL THEN RAISE EXCEPTION 'Alternative pool not found or access denied'; END IF;

  /* 2️⃣ Handle Selection Trajectories */
  IF p_action = 'accept' THEN
    IF p_chosen_item_id IS NULL THEN RAISE EXCEPTION 'Accept actions require a targeted item choice ID'; END IF;

    -- Fetch info for the selected alternative child item row
    SELECT ai.product_id, ai.suggested_quantity, p.name_en
    INTO v_prod_id, v_qty, v_prod_name
    FROM public.order_alternative_items ai
    JOIN public.products p ON p.id = ai.product_id
    WHERE ai.id = p_chosen_item_id AND ai.alternative_request_id = p_request_id;

    -- Validate stock layout parameters for the winner
    SELECT stock_quantity, stock_mode INTO v_stock, v_stock_mode FROM public.product_inventory WHERE product_id = v_prod_id AND pickup_location_id = v_loc_id;
    IF (v_stock_mode = 'out_stock' OR (v_stock_mode = 'tracked' AND (v_stock IS NULL OR v_stock < v_qty)) OR v_stock_mode IS NULL) THEN
      RAISE EXCEPTION 'The item you selected is no longer available in the requested quantity.';
    END IF;

    -- Ensure original parent item remains flagged as removed
    UPDATE public.order_items SET removed_by_agent = true WHERE id = v_order_item_id;

    -- Add the accepted replacement into your primary order items table array
    INSERT INTO public.order_items (order_id, product_id, quantity, price_at_purchase, points_earned_at_purchase, tax_amount)
    SELECT v_order_id, p.id, v_qty, public.get_product_offer_price(p.id, v_loc_id), pi.points_earned, ROUND((public.get_product_offer_price(p.id, v_loc_id) * v_qty) * (COALESCE(t.percentage, 0) / 100), 2)
    FROM public.products p 
    INNER JOIN public.product_inventory pi ON pi.product_id = p.id AND pi.pickup_location_id = v_loc_id 
    LEFT JOIN public.taxes t ON t.id = p.tax_id 
    WHERE p.id = v_prod_id;

    v_msg := 'Customer accepted alternative: ' || v_prod_name || ' (Order: ' || v_order_num || ')';

  ELSE
    -- Customer explicitly rejects all suggested options
    UPDATE public.order_items 
    SET removed_by_agent = true, removal_reason = 'rejected by customer'
    WHERE id = v_order_item_id;

    v_msg := 'Customer rejected all proposed alternatives for order: ' || v_order_num;
    v_prod_name := 'None (Rejected)';
  END IF;

  /* 3️⃣ Resolve State Machine and Sync Invoices */
  UPDATE public.order_alternative_requests SET status = 'resolved', updated_at = now() WHERE id = p_request_id;
  
  -- Recalculate subtotal, tax_amount, and grand totals automatically 🚀
  PERFORM public.recalculate_order_total(v_order_id);

  /* 4️⃣ Dispatch Webhook Alerts / Notifications */
  IF v_requesting_agent_id IS NOT NULL THEN
    PERFORM public.create_notification(v_requesting_agent_id, CASE WHEN p_action = 'accept' THEN 'alternative_accepted'::public.notification_event ELSE 'alternative_rejected'::public.notification_event END, v_msg, v_order_id, NULL);
  END IF;

  /* 5️⃣ Return JSON Response payload */
  -- 🆕 Passes execution results straight back to the API client layer
  RETURN jsonb_build_object(
    'success', true,
    'message', 'Alternative request successfully resolved via ' || p_action || ' trajectory.',
    'order_id', v_order_id,
    'order_number', v_order_num,
    'resolution_action', p_action,
    'accepted_product_name', v_prod_name
  );
END;$$;


ALTER FUNCTION "public"."resolve_alternative_product"("p_request_id" "uuid", "p_action" "text", "p_chosen_item_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."resolve_alternative_product_old"("p_request_id" "uuid", "p_action" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_order_id uuid;
  v_order_item_id uuid;
  v_order_num text;
  v_requesting_agent_id uuid;
  v_prod_id uuid;
  v_qty int;
  v_loc_id uuid;
  v_stock int;
  v_stock_mode text;
  v_prod_name text;
  v_msg text;
BEGIN
  /* 0️⃣ Safety Checks */
  PERFORM assert_not_blocked();

  IF p_action NOT IN ('accept', 'reject') THEN
    RAISE EXCEPTION 'Invalid action. Must be accept or reject';
  END IF;

  /* 1️⃣ Fetch Details using requested_by from the OAR table */
  SELECT
    oar.order_id,
    oar.order_item_id,      -- 👈 Grab parent item relation to track the pool
    o.order_number,
    oar.requested_by,       
    oar.suggested_product_id,
    oar.suggested_quantity,
    o.pickup_location_id,
    p.name_en
  INTO
    v_order_id,
    v_order_item_id,
    v_order_num,
    v_requesting_agent_id,
    v_prod_id,
    v_qty,
    v_loc_id,
    v_prod_name
  FROM order_alternative_requests oar
  JOIN orders o ON o.id = oar.order_id
  JOIN products p ON p.id = oar.suggested_product_id
  WHERE oar.id = p_request_id
    AND oar.status = 'pending'
    AND o.user_id = auth.uid(); -- Ensure only the customer can resolve

  IF v_order_id IS NULL THEN
    RAISE EXCEPTION 'Alternative request option not found or unauthorized access.';
  END IF;

  /* 2️⃣ Handle Accept/Reject Logic */
  IF p_action = 'accept' THEN
    /* -----------------------------------------------------------
       Updated Stock Validation for Alternative Product
    ----------------------------------------------------------- */
    SELECT stock_quantity, stock_mode INTO v_stock, v_stock_mode
    FROM product_inventory
    WHERE product_id = v_prod_id AND pickup_location_id = v_loc_id;

    -- Block if the item is no longer available based on its mode
    IF (
      v_stock_mode = 'out_stock' 
      OR 
      (v_stock_mode = 'tracked' AND (v_stock IS NULL OR v_stock < v_qty))
      OR
      v_stock_mode IS NULL
    ) THEN
      RAISE EXCEPTION 'Item % is no longer available in the required quantity at this location.', v_prod_name;
    END IF;

    UPDATE order_items
    SET
      removed_by_agent = true,
      removal_reason = 'Substituted with alternative choice',
      updated_at = now()
    WHERE id = v_order_item_id 
      AND order_id = v_order_id;

    -- Add the chosen alternative to Order Items
    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase, points_earned_at_purchase, tax_amount)
    SELECT v_order_id, p.id, v_qty, get_product_offer_price(p.id,v_loc_id), pi.points_earned,
           ROUND((get_product_offer_price(p.id,v_loc_id) * v_qty) * (COALESCE(t.percentage, 0) / 100), 2)
    FROM products p 
    INNER JOIN product_inventory pi ON pi.product_id = p.id AND pi.pickup_location_id = v_loc_id
    LEFT JOIN taxes t ON t.id = p.tax_id WHERE p.id = v_prod_id;

    -- 🔄 Pool Maintenance: Resolve ALL competing options for this single item layout
    UPDATE order_alternative_requests 
    SET status = 'resolved', updated_at = now() 
    WHERE order_item_id = v_order_item_id;

    v_msg := 'Customer ACCEPTED alternative choice ' || v_prod_name || ' (Order: ' || v_order_num || ')';
  
  ELSE
    -- Customer rejected this individual choice row
    UPDATE order_alternative_requests 
    SET status = 'resolved', updated_at = now() 
    WHERE id = p_request_id;

   -- 🆕 Explicitly make/keep removed_by_agent as true when rejecting an alternative option.
    -- This keeps the parent item excluded from the pricing totals even if the pool runs dry.
    UPDATE order_items 
    SET 
      removed_by_agent = true, 
      removal_reason = 'Alternative alternative rejected by customer',
      updated_at = now() 
    WHERE id = v_order_item_id AND order_id = v_order_id;

    v_msg := 'Customer REJECTED alternative choice ' || v_prod_name || ' (Order: ' || v_order_num || ')';
  END IF;

  /* -----------------------------------------------------------
     Refresh Totals for BOTH Accept and Reject
  ----------------------------------------------------------- */
  PERFORM recalculate_order_total(v_order_id);

  /* 3️⃣ Notify requesting agent */
  IF v_requesting_agent_id IS NOT NULL THEN
    PERFORM create_notification(
      v_requesting_agent_id,
      CASE WHEN p_action = 'accept' THEN 'alternative_accepted'::public.notification_event ELSE 'alternative_rejected'::public.notification_event END,
      v_msg,
      v_order_id,
      NULL
    );
  END IF;

END;$$;


ALTER FUNCTION "public"."resolve_alternative_product_old"("p_request_id" "uuid", "p_action" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."restore_failed_order_to_cart"("p_order_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
    v_order_user_id uuid;
    v_location_id uuid;
    v_item_count integer;
BEGIN
    -- 1️⃣ Get User and their Location from the order
    SELECT user_id, pickup_location_id INTO v_order_user_id, v_location_id
    FROM public.orders
    WHERE id = p_order_id;

    -- 2️⃣ Validation: Ensure the order exists
    IF v_order_user_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'message', 'Order not found.');
    END IF;

    -- 3️⃣ Wipe the current cart for a clean restoration
    DELETE FROM public.cart_items 
    WHERE user_id = v_order_user_id;

    -- 4️⃣ Restore items, but ONLY those currently in stock at that location
    INSERT INTO public.cart_items (user_id, product_id, quantity)
    SELECT 
        v_order_user_id, 
        oi.product_id, 
        oi.quantity
    FROM public.order_items oi
    JOIN public.product_inventory pi ON pi.product_id = oi.product_id 
        AND pi.pickup_location_id = v_location_id
    WHERE oi.order_id = p_order_id
      AND oi.removed_by_agent = false
      AND pi.stock_quantity >= oi.quantity; -- 🛡️ Stock safety check

    GET DIAGNOSTICS v_item_count = ROW_COUNT;

    RETURN jsonb_build_object(
        'success', true,
        'items_restored', v_item_count,
        'user_id', v_order_user_id
    );
END;
$$;


ALTER FUNCTION "public"."restore_failed_order_to_cart"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_order_number"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'extensions'
    AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    -- Calls the utility function we just secured
    NEW.order_number := public.generate_order_number();
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."set_order_number"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."settle_confirmed_order"("p_order_id" "uuid", "p_target_method" "public"."payment_method") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
    v_user_id uuid := auth.uid();
    v_order_status public.order_status;
    v_order_user_id uuid;
    v_total_amount numeric(10,2);
    v_allowed_methods public.payment_method[];
    v_user_current_points integer;
    v_points_needed integer;
    v_points_ratio numeric := 100.0; 
    v_settlement_result jsonb;
    
    -- 🆕 Added for strict safety state cross-checking
    v_current_method public.payment_method;
    v_current_payment_status public.payment_status;
BEGIN
    /* 1️⃣ Security & Authentication Check */
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    PERFORM public.assert_not_blocked();

    /* 2️⃣ Row Locking & Context Gathering */
    SELECT user_id, status, total_amount, payment_method, payment_status
    INTO v_order_user_id, v_order_status, v_total_amount, v_current_method, v_current_payment_status
    FROM public.orders 
    WHERE id = p_order_id
    FOR UPDATE;

    IF v_order_user_id IS NULL THEN
        RAISE EXCEPTION 'Order not found';
    END IF;

    IF v_order_user_id IS DISTINCT FROM v_user_id THEN
        RAISE EXCEPTION 'Access Denied: Invoices must be settled by the primary account holder';
    END IF;

    /* 3️⃣ Strict State Verification */
    IF v_order_status IS DISTINCT FROM 'confirmed_by_agent'::public.order_status THEN
        RAISE EXCEPTION 'Invalid Operation: Settlement can only occur on orders currently confirmed by an agent (Current Status: %)', v_order_status::text;
    END IF;

    /* ------------------------------------------------------------------
       🆕 STRATIFIED PAYMENT Lifecycle Guard Rails
    ------------------------------------------------------------------ */
    -- Rule 1: Absolute double-payment block for finalized point wallets
    IF v_current_method = 'points'::public.payment_method AND v_current_payment_status = 'success'::public.payment_status THEN
        RAISE EXCEPTION 'Payment Protection: This order has already been successfully settled and paid using points.';
    END IF;

    -- Rule 2: Active card intent processing fallback path
    IF v_current_method = 'card'::public.payment_method AND v_current_payment_status = 'initiated'::public.payment_status THEN
        -- If the incoming method matches, pass it through silently without altering state
        IF p_target_method = 'card'::public.payment_method THEN
            RETURN jsonb_build_object(
                'success', true,
                'order_id', p_order_id,
                'payment_method', v_current_method,
                'details', jsonb_build_object(
                    'paid_immediately', false,
                    'message', 'Card intent is already active and processing. Preserving transaction structure.'
                )
            );
        ELSE
            -- If trying to switch away from active processing card layout without failing first, block it
            RAISE EXCEPTION 'Strategy Locked: An active card transaction is currently processing. You can only change payment methods if the card status is failed.';
        END IF;
    END IF;

    -- Rule 3: Deny general method switches away from card if it hasn't hard failed yet
    IF v_current_method = 'card'::public.payment_method 
       AND v_current_payment_status IS DISTINCT FROM 'failed'::public.payment_status 
       AND p_target_method IS DISTINCT FROM 'card'::public.payment_method 
    THEN
        RAISE EXCEPTION 'Strategy Locked: Cannot change method. Existing card payment track must be failed before switching strategies.';
    END IF;

    /* 4️⃣ Location Compatibility Validation */
    SELECT allowed_payment_methods INTO v_allowed_methods
    FROM public.pickup_locations
    WHERE id = (SELECT pickup_location_id FROM public.orders WHERE id = p_order_id);

    IF NOT (p_target_method = ANY(v_allowed_methods)) THEN
        RAISE EXCEPTION 'Method Denied: The selected option (%) is not accepted at this pickup location', p_target_method::text;
    END IF;

    /* 5️⃣ Trajectory Branching: Points vs Cash/Card */
    IF p_target_method = 'points'::public.payment_method THEN
        
        v_points_needed := (v_total_amount * v_points_ratio)::integer;

        SELECT COALESCE(total_points, 0) INTO v_user_current_points 
        FROM public.profiles 
        WHERE id = v_user_id 
        FOR UPDATE;

        IF v_user_current_points < v_points_needed THEN
            RAISE EXCEPTION 'ERR_INSUFFICIENT_POINTS: Your balance of % points is inadequate for this % points transaction', 
                v_user_current_points, v_points_needed;
        END IF;

        -- Atomic Balance Deduction
        UPDATE public.profiles 
        SET total_points = total_points - v_points_needed
        WHERE id = v_user_id;

        -- Insert Ledger Record
        INSERT INTO public.point_transactions (
            user_id,
            point,
            transaction_type,
            related_order_id,
            description
        )
        VALUES (
            v_user_id,
            -v_points_needed,
            'redeemed_for_purchase',
            p_order_id,
            'Points deducted via unified settlement function'
        );

        -- Update Order Document to success status immediately
        UPDATE public.orders 
        SET 
            payment_method = p_target_method,
            payment_status = 'success'::public.payment_status, 
            total_points_redeemed = v_points_needed,
            updated_at = now()
        WHERE id = p_order_id;

        v_settlement_result := jsonb_build_object(
            'paid_immediately', true,
            'points_deducted', v_points_needed,
            'remaining_balance', v_user_current_points - v_points_needed
        );

    ELSE
        /* Branch for cash_at_pickup or card layout */
        UPDATE public.orders 
        SET 
            payment_method = p_target_method,
            payment_status = 'initiated'::public.payment_status, 
            total_points_redeemed = 0, 
            updated_at = now()
        WHERE id = p_order_id;

        v_settlement_result := jsonb_build_object(
            'paid_immediately', false,
            'message', 'Payment strategy updated to initiated state. Awaiting processing during execution track.'
        );
    END IF;

    -- Sync and refresh totals
    PERFORM public.recalculate_order_total(p_order_id);

    RETURN jsonb_build_object(
        'success', true,
        'order_id', p_order_id,
        'payment_method', p_target_method,
        'details', v_settlement_result
    );
END;$$;


ALTER FUNCTION "public"."settle_confirmed_order"("p_order_id" "uuid", "p_target_method" "public"."payment_method") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."suggest_alternative_products"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_customer_id uuid;
  v_request_id uuid;
  v_order_number text; -- 🆕 Variable to hold the order identifier for the response
  v_existing_status text;
BEGIN
  /* 1️⃣ Verify Agent Status and Order State */
  -- 🆕 Plucked order_number directly into our tracking variables early
  SELECT o.user_id, o.order_number 
  INTO v_customer_id, v_order_number
  FROM public.orders o
  JOIN public.profiles a ON a.id = auth.uid()
  WHERE o.id = p_order_id 
    AND a.role = 'agent' 
    AND o.pickup_location_id = a.assigned_location_id 
    AND o.status = 'pending';

  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized or Order is in a final state';
  END IF;

  /* 2️⃣ Validation: Check that parent item exists */
  IF NOT EXISTS (
    SELECT 1 FROM public.order_items 
    WHERE id = p_order_item_id AND order_id = p_order_id
  ) THEN
    RAISE EXCEPTION 'Order item not found';
  END IF;

  /* 3️⃣ Fetch Existing Parent Tracker Row */
  SELECT id, status INTO v_request_id, v_existing_status
  FROM public.order_alternative_requests
  WHERE order_id = p_order_id AND order_item_id = p_order_item_id
  ORDER BY created_at DESC
  LIMIT 1;

  /* 4️⃣ Conditional Upsert & Process Child Items */
  IF v_request_id IS NOT NULL AND v_existing_status = 'pending' THEN
    -- 🔄 Parent is pending: Update notes and refresh the items array
    UPDATE public.order_alternative_requests
    SET note = p_note,
        updated_at = now()
    WHERE id = v_request_id;

    -- 🗑️ Clear out old child items to make room for the new array
    DELETE FROM public.order_alternative_items
    WHERE alternative_request_id = v_request_id;

    /* 5️⃣ Bulk Insert Child Items Array */
    INSERT INTO public.order_alternative_items (alternative_request_id, product_id, suggested_quantity)
    SELECT v_request_id, raw_rows.product_id, raw_rows.quantity
    FROM jsonb_to_recordset(p_suggestions) AS raw_rows(product_id uuid, quantity integer);

    /* 6️⃣ Notify Customer */
    PERFORM public.create_notification(
      v_customer_id, 
      'alternative_suggested'::public.notification_event, 
      'Alternative options have been updated for your order.', 
      p_order_id, 
      NULL
    );

    -- Ensure original item stays marked as removed
    UPDATE public.order_items
    SET removed_by_agent = true, 
        removal_reason = COALESCE(p_note, 'Item unavailable'), 
        updated_at = now()
    WHERE id = p_order_item_id AND order_id = p_order_id;

    /* 7️⃣ Return Success Response */
    RETURN jsonb_build_object(
      'success', true,
      'message', 'Alternative product options updated and customer notified successfully.',
      'order_id', p_order_id,
      'order_number', v_order_number,
      'alternative_request_id', v_request_id
    );

  ELSIF v_request_id IS NOT NULL AND v_existing_status != 'pending' THEN
    -- 🛑 Parent exists but is resolved/finalized: Do nothing, do not create a new parent
    RETURN jsonb_build_object(
      'success', false,
      'message', 'Alternative request has already been resolved and cannot be modified.',
      'order_id', p_order_id,
      'order_number', v_order_number,
      'alternative_request_id', v_request_id
    );

  ELSE
    -- 🆕 No parent record ever existed: Create the initial baseline request
    UPDATE public.order_items
    SET removed_by_agent = true, 
        removal_reason = COALESCE(p_note, 'Item unavailable'), 
        updated_at = now()
    WHERE id = p_order_item_id AND order_id = p_order_id;

    INSERT INTO public.order_alternative_requests (order_id, order_item_id, requested_by, note, status)
    VALUES (p_order_id, p_order_item_id, auth.uid(), p_note, 'pending')
    RETURNING id INTO v_request_id;

    INSERT INTO public.order_alternative_items (alternative_request_id, product_id, suggested_quantity)
    SELECT v_request_id, raw_rows.product_id, raw_rows.quantity
    FROM jsonb_to_recordset(p_suggestions) AS raw_rows(product_id uuid, quantity integer);

    PERFORM public.create_notification(
      v_customer_id, 
      'alternative_suggested'::public.notification_event, 
      'Alternative options have been suggested for your order.', 
      p_order_id, 
      NULL
    );

    RETURN jsonb_build_object(
      'success', true,
      'message', 'Alternative product options submitted and customer notified successfully.',
      'order_id', p_order_id,
      'order_number', v_order_number,
      'alternative_request_id', v_request_id
    );
  END IF;
END;$$;


ALTER FUNCTION "public"."suggest_alternative_products"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."suggest_alternative_products_old"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_customer_id uuid;
  v_request_id uuid;
  v_order_number text; -- 🆕 Variable to hold the order identifier for the response
BEGIN
  /* 1️⃣ Verify Agent Status and Order State */
  -- 🆕 Plucked order_number directly into our tracking variables early
  SELECT o.user_id, o.order_number 
  INTO v_customer_id, v_order_number
  FROM public.orders o
  JOIN public.profiles a ON a.id = auth.uid()
  WHERE o.id = p_order_id 
    AND a.role = 'agent' 
    AND o.pickup_location_id = a.assigned_location_id 
    AND o.status = 'pending';

  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized or Order is in a final state';
  END IF;

  /* 2️⃣ Validation: Check that parent item hasn't already been modified */
  IF NOT EXISTS (
    SELECT 1 FROM public.order_items 
    WHERE id = p_order_item_id AND order_id = p_order_id AND removed_by_agent = false
  ) THEN
    RAISE EXCEPTION 'Order item not found or already removed';
  END IF;

  /* 3️⃣ Deactivate Original Item early in fulfillment track */
  UPDATE public.order_items
  SET removed_by_agent = true, 
      removal_reason = COALESCE(p_note, 'Item unavailable'), 
      updated_at = now()
  WHERE id = p_order_item_id AND order_id = p_order_id;

  /* 4️⃣ Insert Parent Tracker Row */
  INSERT INTO public.order_alternative_requests (order_id, order_item_id, requested_by, note, status)
  VALUES (p_order_id, p_order_item_id, auth.uid(), p_note, 'pending')
  RETURNING id INTO v_request_id;

  /* 5️⃣ Bulk Insert Child Items Array */
  INSERT INTO public.order_alternative_items (alternative_request_id, product_id, suggested_quantity)
  SELECT v_request_id, raw_rows.product_id, raw_rows.quantity
  FROM jsonb_to_recordset(p_suggestions) AS raw_rows(product_id uuid, quantity integer);

  /* 6️⃣ Notify Customer */
  PERFORM public.create_notification(
    v_customer_id, 
    'alternative_suggested'::public.notification_event, 
    'Alternative options have been suggested for your order.', 
    p_order_id, 
    NULL
  );

  /* 7️⃣ Return response */
  -- 🆕 Packages up context metadata cleanly so your frontend knows precisely what changed
  RETURN jsonb_build_object(
    'success', true,
    'message', 'Alternative product options submitted and customer notified successfully.',
    'order_id', p_order_id,
    'order_number', v_order_number,
    'alternative_request_id', v_request_id
  );
END;$$;


ALTER FUNCTION "public"."suggest_alternative_products_old"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_user_default_location"("p_location_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_location_name text;
BEGIN
  /* 0️⃣ Security: Check Authentication First */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  /* 1️⃣ Security: Ensure user is not blocked */
  PERFORM assert_not_blocked();

  /* 2️⃣ Validate location and capture name for the feedback message */
  SELECT name INTO v_location_name
  FROM pickup_locations 
  WHERE id = p_location_id 
    AND is_active = true 
    AND is_deleted = false;

  IF v_location_name IS NULL THEN
    RAISE EXCEPTION 'Invalid or inactive pickup location';
  END IF;

  /* 3️⃣ Perform the update */
  UPDATE profiles
  SET 
    default_pickup_location_id = p_location_id,
    updated_at = now()
  WHERE id = v_user_id;

  /* 4️⃣ Clear the User's Cart 🆕 */
  -- Because pricing/stock is location-specific, existing cart items 
  -- from the old location are now invalid.
  DELETE FROM public.cart_items
  WHERE user_id = v_user_id;

  /* 4️⃣ Return success feedback 🆕 */
  RETURN jsonb_build_object(
    'success', true,
    'message', 'Default location changed to ' || v_location_name,
    'data', jsonb_build_object(
      'location_id', p_location_id,
      'location_name', v_location_name,
      'updated_at', now()
    )
  );
END;$$;


ALTER FUNCTION "public"."update_user_default_location"("p_location_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."upsert_product_with_inventory"("p_id" "uuid" DEFAULT NULL::"uuid", "p_name_en" "text" DEFAULT NULL::"text", "p_name_fr" "text" DEFAULT NULL::"text", "p_brand_id" "uuid" DEFAULT NULL::"uuid", "p_category_id" "uuid" DEFAULT NULL::"uuid", "p_quantity_label" "text" DEFAULT NULL::"text", "p_image_url" "text" DEFAULT NULL::"text", "p_tax_id" "uuid" DEFAULT NULL::"uuid", "p_is_active" boolean DEFAULT true, "p_inventory" "jsonb" DEFAULT '[]'::"jsonb") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
    v_product_id UUID;
BEGIN
    IF NOT is_admin() THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;

    -- 1. Upsert Product (points_earned removed)
    INSERT INTO products (
        id, name_en, name_fr, brand_id, category_id, 
        quantity_label, image_url, tax_id, is_active
    )
    VALUES (
        COALESCE(p_id, gen_random_uuid()),
        p_name_en, p_name_fr, p_brand_id, p_category_id,
        p_quantity_label, p_image_url, p_tax_id, p_is_active
    )
    ON CONFLICT (id) DO UPDATE SET
        name_en = EXCLUDED.name_en,
        name_fr = EXCLUDED.name_fr,
        brand_id = EXCLUDED.brand_id,
        category_id = EXCLUDED.category_id,
        quantity_label = EXCLUDED.quantity_label,
        image_url = EXCLUDED.image_url,
        tax_id = EXCLUDED.tax_id,
        is_active = EXCLUDED.is_active,
        updated_at = now()
    RETURNING id INTO v_product_id;

    -- 2. Sync Location Data with Logic Check
    WITH updated_inventory AS (
        INSERT INTO product_inventory (
            product_id, 
            pickup_location_id, 
            stock_quantity, 
            price, 
            stock_mode,
            points_earned
        )
        SELECT 
            v_product_id,
            (item->>'pickup_location_id')::uuid,
            -- 🛡️ Logic: Only allow quantity if mode is 'tracked'
            CASE 
                WHEN (item->>'stock_mode') = 'tracked' THEN (item->>'stock_quantity')::integer 
                ELSE NULL 
            END,
            (item->>'price')::numeric,
            COALESCE((item->>'stock_mode')::inventory_mode, 'tracked'),
            COALESCE((item->>'points_earned')::integer, 0)
        FROM jsonb_array_elements(p_inventory) AS item
        ON CONFLICT (product_id, pickup_location_id) DO UPDATE SET
            stock_quantity = EXCLUDED.stock_quantity,
            price = EXCLUDED.price,
            stock_mode = EXCLUDED.stock_mode,
            points_earned = EXCLUDED.points_earned,
            updated_at = now()
        RETURNING pickup_location_id
    )
    DELETE FROM product_inventory
    WHERE product_id = v_product_id
      AND pickup_location_id NOT IN (SELECT pickup_location_id FROM updated_inventory);

    RETURN v_product_id;
END;
$$;


ALTER FUNCTION "public"."upsert_product_with_inventory"("p_id" "uuid", "p_name_en" "text", "p_name_fr" "text", "p_brand_id" "uuid", "p_category_id" "uuid", "p_quantity_label" "text", "p_image_url" "text", "p_tax_id" "uuid", "p_is_active" boolean, "p_inventory" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."validate_membership_coupon"("p_coupon_code" "text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
    v_user_id uuid := auth.uid();
BEGIN
    -- 1. Security Check (Must be logged in)
    -- If not logged in, this will stop execution and throw an error
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- 2. Validation Logic
    -- Returns true only if the code matches, is active, and has slots left
    RETURN EXISTS (
        SELECT 1 
        FROM public.membership_coupon
        WHERE id = 1 
          AND promo_code = p_coupon_code 
          AND promo_is_active = true 
          AND promo_current_usage < promo_max_usage
    );
END;
$$;


ALTER FUNCTION "public"."validate_membership_coupon"("p_coupon_code" "text") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."banner_products" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "banner_id" "uuid" NOT NULL,
    "product_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."banner_products" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."banners" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "title" "text" NOT NULL,
    "image" "text" NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "is_deleted" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "title_fr" "text"
);


ALTER TABLE "public"."banners" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."brands" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name_en" "text" NOT NULL,
    "name_fr" "text" NOT NULL,
    "is_deleted" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "is_active" boolean DEFAULT true NOT NULL,
    "image" "text"
);


ALTER TABLE "public"."brands" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."cart_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "product_id" "uuid",
    "quantity" integer NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."cart_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."categories" (
    "name_en" "text" NOT NULL,
    "name_fr" "text" NOT NULL,
    "is_deleted" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL
);


ALTER TABLE "public"."categories" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."favorites" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "product_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."favorites" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."membership_config" (
    "id" integer NOT NULL,
    "membership_fee" numeric DEFAULT 50.00,
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "membership_config_id_check" CHECK (("id" = 1))
);


ALTER TABLE "public"."membership_config" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."membership_coupon" (
    "id" integer NOT NULL,
    "promo_code" "text" DEFAULT 'FIRST100'::"text",
    "promo_max_usage" integer DEFAULT 100,
    "promo_current_usage" integer DEFAULT 0 NOT NULL,
    "promo_is_active" boolean DEFAULT true,
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "membership_coupon_id_check" CHECK (("id" = 1))
);


ALTER TABLE "public"."membership_coupon" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."membership_id_seq"
    START WITH 10001
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."membership_id_seq" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."membership_payments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "amount" numeric(10,2) DEFAULT 50.00 NOT NULL,
    "status" "public"."payment_status" DEFAULT 'initiated'::"public"."payment_status",
    "auto_renew" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "payment_id" "uuid",
    "is_renewal" boolean DEFAULT false,
    "membership_from" "date",
    "membership_to" "date",
    "payment_source" "text" DEFAULT 'stripe'::"text",
    CONSTRAINT "membership_payments_payment_source_check" CHECK (("payment_source" = ANY (ARRAY['stripe'::"text", 'coupon'::"text"])))
);


ALTER TABLE "public"."membership_payments" OWNER TO "postgres";


COMMENT ON COLUMN "public"."membership_payments"."membership_from" IS 'The start date this specific payment covers';



COMMENT ON COLUMN "public"."membership_payments"."membership_to" IS 'The expiry date after this payment is processed';



CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "event" "public"."notification_event" NOT NULL,
    "message" "text" NOT NULL,
    "order_id" "uuid",
    "prepay_plan_id" "uuid",
    "is_read" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "is_deleted" boolean DEFAULT false NOT NULL,
    "image" "text",
    "message_fr" "text"
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."order_alternative_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "alternative_request_id" "uuid" NOT NULL,
    "product_id" "uuid" NOT NULL,
    "suggested_quantity" integer DEFAULT 1 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."order_alternative_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."order_alternative_requests" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "order_id" "uuid" NOT NULL,
    "order_item_id" "uuid" NOT NULL,
    "requested_by" "uuid" NOT NULL,
    "status" "public"."alternative_request_status" DEFAULT 'pending'::"public"."alternative_request_status",
    "note" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."order_alternative_requests" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."order_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "order_id" "uuid",
    "product_id" "uuid",
    "quantity" integer NOT NULL,
    "price_at_purchase" numeric(10,2),
    "removed_by_agent" boolean DEFAULT false,
    "removal_reason" "text",
    "points_earned_at_purchase" integer,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "tax_amount" numeric(10,2) DEFAULT 0
);


ALTER TABLE "public"."order_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."orders" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "pickup_location_id" "uuid",
    "status" "public"."order_status" DEFAULT 'pending'::"public"."order_status",
    "payment_method" "public"."payment_method",
    "total_amount" numeric(10,2),
    "total_points_redeemed" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "order_number" "text" NOT NULL,
    "subtotal_amount" numeric(10,2),
    "tax_amount" numeric(10,2),
    "cancelled_at" timestamp with time zone,
    "cancelled_by" "public"."user_role",
    "rejected_reason" "text",
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "processed_by_agent_id" "uuid",
    "payment_id" "uuid",
    "payment_status" "public"."payment_status"
);

ALTER TABLE ONLY "public"."orders" REPLICA IDENTITY FULL;


ALTER TABLE "public"."orders" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."pickup_locations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "address" "text" NOT NULL,
    "is_deleted" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "is_active" boolean DEFAULT true NOT NULL,
    "name_fr" "text",
    "address_fr" "text",
    "allowed_payment_methods" "public"."payment_method"[] DEFAULT ARRAY['cash_at_pickup'::"public"."payment_method", 'card'::"public"."payment_method", 'points'::"public"."payment_method"]
);


ALTER TABLE "public"."pickup_locations" OWNER TO "postgres";


COMMENT ON COLUMN "public"."pickup_locations"."allowed_payment_methods" IS 'List of payment methods accepted at this specific location';



CREATE TABLE IF NOT EXISTS "public"."products" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "image_url" "text",
    "name_en" "text" NOT NULL,
    "name_fr" "text" NOT NULL,
    "is_deleted" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "category_id" "uuid",
    "brand_id" "uuid",
    "is_active" boolean DEFAULT true NOT NULL,
    "quantity_label" "text",
    "tax_id" "uuid"
);


ALTER TABLE "public"."products" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "membership_id" "text" DEFAULT "lpad"(("nextval"('"public"."membership_id_seq"'::"regclass"))::"text", 5, '0'::"text") NOT NULL,
    "membership_type" "public"."membership_type" DEFAULT 'none'::"public"."membership_type",
    "membership_status" "public"."membership_status" DEFAULT 'pending_payment'::"public"."membership_status",
    "total_points" integer DEFAULT 0,
    "preferred_language" "public"."language_type" DEFAULT 'en'::"public"."language_type",
    "role" "public"."user_role" DEFAULT 'customer'::"public"."user_role",
    "assigned_location_id" "uuid",
    "membership_start_date" "date",
    "membership_end_date" "date",
    "is_deleted" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "full_name" "text",
    "email" "text",
    "blocked" boolean DEFAULT false NOT NULL,
    "gender" "public"."gender_type",
    "nationality" "text",
    "state" "text",
    "city" "text",
    "address" "text",
    "referral_code" "text" DEFAULT ('GZ'::"text" || "upper"("substring"(("gen_random_uuid"())::"text", 1, 8))),
    "default_pickup_location_id" "uuid",
    "stripe_customer_id" "text",
    "is_registered" boolean DEFAULT false NOT NULL,
    "postal_code" "text",
    "first_name" "text",
    "last_name" "text",
    "is_email_verified" boolean DEFAULT false,
    "phone" "text"
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."order_details" WITH ("security_invoker"='on') AS
 SELECT "o"."id" AS "order_id",
    "o"."order_number",
    "o"."status",
    "o"."payment_method",
    "o"."payment_status",
    "o"."subtotal_amount",
    "o"."tax_amount",
    "o"."total_amount",
    "o"."total_points_redeemed",
    "o"."created_at",
    "o"."rejected_reason",
    "p"."id" AS "customer_id",
    "p"."full_name" AS "customer_name",
    "p"."email" AS "customer_email",
    "pl"."id" AS "pickup_location_id",
    "pl"."name" AS "pickup_location_name",
    "pl"."address" AS "pickup_location_address",
    ( SELECT COALESCE("jsonb_agg"("item_data".*), '[]'::"jsonb") AS "coalesce"
           FROM ( SELECT "oi"."id" AS "order_item_id",
                    "oi"."product_id",
                    "pr"."name_en" AS "product_name_en",
                    "pr"."name_fr" AS "product_name_fr",
                    "pr"."image_url",
                    "oi"."quantity",
                    "oi"."price_at_purchase",
                    "oi"."tax_amount",
                    "oi"."points_earned_at_purchase",
                    "oi"."removed_by_agent",
                    "oi"."removal_reason"
                   FROM ("public"."order_items" "oi"
                     JOIN "public"."products" "pr" ON (("pr"."id" = "oi"."product_id")))
                  WHERE ("oi"."order_id" = "o"."id")
                  ORDER BY "oi"."created_at") "item_data") AS "items"
   FROM (("public"."orders" "o"
     JOIN "public"."profiles" "p" ON (("p"."id" = "o"."user_id")))
     JOIN "public"."pickup_locations" "pl" ON (("pl"."id" = "o"."pickup_location_id")));


ALTER VIEW "public"."order_details" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."order_details_view" AS
SELECT
    NULL::"uuid" AS "order_id",
    NULL::"text" AS "order_number",
    NULL::"public"."order_status" AS "status",
    NULL::"public"."payment_method" AS "payment_method",
    NULL::numeric(10,2) AS "subtotal_amount",
    NULL::numeric(10,2) AS "tax_amount",
    NULL::numeric(10,2) AS "total_amount",
    NULL::integer AS "total_points_redeemed",
    NULL::timestamp with time zone AS "created_at",
    NULL::"uuid" AS "customer_id",
    NULL::"text" AS "customer_name",
    NULL::"text" AS "customer_email",
    NULL::"uuid" AS "pickup_location_id",
    NULL::"text" AS "pickup_location_name",
    NULL::"text" AS "pickup_location_address",
    NULL::json AS "items";


ALTER VIEW "public"."order_details_view" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."point_transactions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "point" integer NOT NULL,
    "transaction_type" "public"."point_transaction_type",
    "related_order_id" "uuid",
    "description" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."point_transactions" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."points_by_pickup_location" WITH ("security_invoker"='on') AS
 SELECT "pl"."id" AS "pickup_location_id",
    "pl"."name" AS "pickup_location_name",
    COALESCE("sum"(("oi"."points_earned_at_purchase" * "oi"."quantity")), (0)::bigint) AS "total_points"
   FROM (("public"."pickup_locations" "pl"
     LEFT JOIN "public"."orders" "o" ON ((("o"."pickup_location_id" = "pl"."id") AND ("o"."status" = 'completed'::"public"."order_status"))))
     LEFT JOIN "public"."order_items" "oi" ON ((("oi"."order_id" = "o"."id") AND ("oi"."removed_by_agent" = false))))
  WHERE (("pl"."is_deleted" = false) AND ("pl"."is_active" = true))
  GROUP BY "pl"."id", "pl"."name";


ALTER VIEW "public"."points_by_pickup_location" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."points_sold_by_brand_location" WITH ("security_invoker"='on') AS
 SELECT "b"."id" AS "brand_id",
    "b"."name_en" AS "brand_name",
    "pl"."id" AS "pickup_location_id",
    "pl"."name" AS "pickup_location_name",
    "sum"(("oi"."points_earned_at_purchase" * "oi"."quantity")) AS "total_points_sold"
   FROM (((("public"."orders" "o"
     JOIN "public"."order_items" "oi" ON (("oi"."order_id" = "o"."id")))
     JOIN "public"."products" "p" ON (("p"."id" = "oi"."product_id")))
     JOIN "public"."brands" "b" ON (("b"."id" = "p"."brand_id")))
     JOIN "public"."pickup_locations" "pl" ON (("pl"."id" = "o"."pickup_location_id")))
  WHERE (("o"."status" = 'completed'::"public"."order_status") AND ("oi"."removed_by_agent" = false))
  GROUP BY "b"."id", "b"."name_en", "pl"."id", "pl"."name";


ALTER VIEW "public"."points_sold_by_brand_location" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."prepay_bonus_schedule" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "plan_type" "text" NOT NULL,
    "weekly_amount" integer NOT NULL,
    "week_number" integer NOT NULL,
    "remaining_bonus_value" numeric(10,2) NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "prepay_bonus_schedule_plan_type_check" CHECK (("plan_type" = ANY (ARRAY['silver'::"text", 'gold'::"text"]))),
    CONSTRAINT "prepay_bonus_schedule_week_number_check" CHECK ((("week_number" >= 1) AND ("week_number" <= 52)))
);


ALTER TABLE "public"."prepay_bonus_schedule" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."prepay_payments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "prepay_plan_id" "uuid" NOT NULL,
    "amount" numeric(10,2) NOT NULL,
    "payment_provider" "text",
    "provider_reference" "text",
    "deposit_date" "date" NOT NULL,
    "status" "public"."payment_status" DEFAULT 'initiated'::"public"."payment_status" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "points_credited" boolean DEFAULT false NOT NULL,
    "points_credited_at" timestamp with time zone
);


ALTER TABLE "public"."prepay_payments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."prepay_plans" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "plan_type" "public"."prepay_plan_type" NOT NULL,
    "weekly_deposit_amount" numeric(10,2) NOT NULL,
    "start_date" "date" NOT NULL,
    "next_deposit_date" "date" NOT NULL,
    "status" "public"."prepay_status" DEFAULT 'active'::"public"."prepay_status" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "end_date" "date"
);


ALTER TABLE "public"."prepay_plans" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."product_inventory" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "product_id" "uuid" NOT NULL,
    "pickup_location_id" "uuid" NOT NULL,
    "stock_quantity" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "price" numeric,
    "stock_mode" "public"."inventory_mode" DEFAULT 'tracked'::"public"."inventory_mode",
    "points_earned" integer DEFAULT 0,
    CONSTRAINT "check_stock_mode_quantity" CHECK (((("stock_mode" = 'tracked'::"public"."inventory_mode") AND ("stock_quantity" IS NOT NULL)) OR (("stock_mode" <> 'tracked'::"public"."inventory_mode") AND ("stock_quantity" IS NULL))))
);


ALTER TABLE "public"."product_inventory" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."product_offers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "product_id" "uuid" NOT NULL,
    "offer_type" "text" NOT NULL,
    "offer_value" numeric(10,2) NOT NULL,
    "start_date" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "end_date" timestamp with time zone,
    "is_active" boolean DEFAULT true,
    "is_deleted" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "product_offers_offer_type_check" CHECK (("offer_type" = ANY (ARRAY['percentage'::"text", 'flat'::"text"])))
);


ALTER TABLE "public"."product_offers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."referral_config" (
    "id" integer NOT NULL,
    "referral_bonus_points" integer DEFAULT 500,
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "referee_bonus_points" integer DEFAULT 200,
    CONSTRAINT "referral_config_id_check" CHECK (("id" = 1))
);


ALTER TABLE "public"."referral_config" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."referrals" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "referrer_id" "uuid",
    "referee_id" "uuid",
    "status" "public"."referral_status" DEFAULT 'pending'::"public"."referral_status",
    "bonus_points_awarded" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "referee_bonus_points_awarded" integer DEFAULT 0
);


ALTER TABLE "public"."referrals" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stripe_payments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "stripe_payment_intent_id" "text",
    "amount" numeric(10,2) NOT NULL,
    "payment_type" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "metadata" "jsonb",
    "currency" "text",
    "order_id" "uuid",
    "membership_payments_id" "uuid",
    "status" "public"."stripe_payment_status" DEFAULT 'initiated'::"public"."stripe_payment_status" NOT NULL,
    CONSTRAINT "stripe_payments_payment_type_check" CHECK (("payment_type" = ANY (ARRAY['order'::"text", 'membership'::"text"])))
);


ALTER TABLE "public"."stripe_payments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."taxes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "percentage" numeric(5,2) NOT NULL,
    "is_active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "is_deleted" boolean DEFAULT false NOT NULL
);


ALTER TABLE "public"."taxes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."webhook_logs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "stripe_event_id" "text" NOT NULL,
    "stripe_request_id" "text",
    "event_type" "text" NOT NULL,
    "status" "text" DEFAULT 'pending'::"text",
    "user_id" "uuid",
    "payload" "jsonb" NOT NULL,
    "error_message" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "stripe_payment_intent_id" "text"
);


ALTER TABLE "public"."webhook_logs" OWNER TO "postgres";


ALTER TABLE ONLY "public"."banner_products"
    ADD CONSTRAINT "banner_products_banner_id_product_id_key" UNIQUE ("banner_id", "product_id");



ALTER TABLE ONLY "public"."banner_products"
    ADD CONSTRAINT "banner_products_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."banners"
    ADD CONSTRAINT "banners_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."brands"
    ADD CONSTRAINT "brands_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_user_id_product_id_key" UNIQUE ("user_id", "product_id");



ALTER TABLE ONLY "public"."categories"
    ADD CONSTRAINT "categories_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."favorites"
    ADD CONSTRAINT "favorites_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."favorites"
    ADD CONSTRAINT "favorites_user_id_product_id_key" UNIQUE ("user_id", "product_id");



ALTER TABLE ONLY "public"."membership_config"
    ADD CONSTRAINT "membership_config_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."membership_coupon"
    ADD CONSTRAINT "membership_coupon_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."membership_payments"
    ADD CONSTRAINT "membership_payments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_alternative_items"
    ADD CONSTRAINT "order_alternative_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_alternative_requests"
    ADD CONSTRAINT "order_alternative_requests_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_items"
    ADD CONSTRAINT "order_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_order_number_key" UNIQUE ("order_number");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."pickup_locations"
    ADD CONSTRAINT "pickup_locations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."point_transactions"
    ADD CONSTRAINT "point_transactions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."prepay_bonus_schedule"
    ADD CONSTRAINT "prepay_bonus_schedule_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."prepay_bonus_schedule"
    ADD CONSTRAINT "prepay_bonus_schedule_plan_type_weekly_amount_week_number_key" UNIQUE ("plan_type", "weekly_amount", "week_number");



ALTER TABLE ONLY "public"."prepay_payments"
    ADD CONSTRAINT "prepay_payments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."prepay_plans"
    ADD CONSTRAINT "prepay_plans_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."product_inventory"
    ADD CONSTRAINT "product_inventory_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."product_inventory"
    ADD CONSTRAINT "product_inventory_product_id_pickup_location_id_key" UNIQUE ("product_id", "pickup_location_id");



ALTER TABLE ONLY "public"."product_offers"
    ADD CONSTRAINT "product_offers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_membership_id_key" UNIQUE ("membership_id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_referral_code_key" UNIQUE ("referral_code");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_stripe_customer_id_key" UNIQUE ("stripe_customer_id");



ALTER TABLE ONLY "public"."referral_config"
    ADD CONSTRAINT "referral_config_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_referrer_id_referee_id_key" UNIQUE ("referrer_id", "referee_id");



ALTER TABLE ONLY "public"."stripe_payments"
    ADD CONSTRAINT "stripe_payments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."stripe_payments"
    ADD CONSTRAINT "stripe_payments_stripe_payment_intent_id_key" UNIQUE ("stripe_payment_intent_id");



ALTER TABLE ONLY "public"."taxes"
    ADD CONSTRAINT "taxes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."webhook_logs"
    ADD CONSTRAINT "webhook_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."webhook_logs"
    ADD CONSTRAINT "webhook_logs_stripe_event_id_key" UNIQUE ("stripe_event_id");



CREATE INDEX "idx_alt_items_request" ON "public"."order_alternative_items" USING "btree" ("alternative_request_id");



CREATE INDEX "idx_alt_requests_item" ON "public"."order_alternative_requests" USING "btree" ("order_item_id");



CREATE INDEX "idx_orders_location" ON "public"."orders" USING "btree" ("pickup_location_id");



CREATE INDEX "idx_orders_processed_by_agent" ON "public"."orders" USING "btree" ("processed_by_agent_id");



CREATE INDEX "idx_orders_user" ON "public"."orders" USING "btree" ("user_id");



CREATE INDEX "idx_points_user" ON "public"."point_transactions" USING "btree" ("user_id");



CREATE INDEX "idx_prepay_active" ON "public"."prepay_plans" USING "btree" ("status");



CREATE INDEX "idx_webhook_logs_event_type" ON "public"."webhook_logs" USING "btree" ("event_type");



CREATE INDEX "idx_webhook_logs_payment_intent_id" ON "public"."webhook_logs" USING "btree" ("stripe_payment_intent_id");



CREATE INDEX "idx_webhook_logs_user_id" ON "public"."webhook_logs" USING "btree" ("user_id");



CREATE UNIQUE INDEX "one_active_prepay_plan_per_user" ON "public"."prepay_plans" USING "btree" ("user_id") WHERE ("status" = 'active'::"public"."prepay_status");



CREATE UNIQUE INDEX "unique_active_offer_per_product" ON "public"."product_offers" USING "btree" ("product_id") WHERE (("is_active" = true) AND ("is_deleted" = false));



CREATE OR REPLACE VIEW "public"."order_details_view" WITH ("security_invoker"='on') AS
 SELECT "o"."id" AS "order_id",
    "o"."order_number",
    "o"."status",
    "o"."payment_method",
    "o"."subtotal_amount",
    "o"."tax_amount",
    "o"."total_amount",
    "o"."total_points_redeemed",
    "o"."created_at",
    "p"."id" AS "customer_id",
    "p"."full_name" AS "customer_name",
    "p"."email" AS "customer_email",
    "pl"."id" AS "pickup_location_id",
    "pl"."name" AS "pickup_location_name",
    "pl"."address" AS "pickup_location_address",
    "json_agg"("json_build_object"('order_item_id', "oi"."id", 'product_id', "oi"."product_id", 'product_name_en', "pr"."name_en", 'product_name_fr', "pr"."name_fr", 'image_url', "pr"."image_url", 'quantity', "oi"."quantity", 'price_at_purchase', "oi"."price_at_purchase", 'points_earned_at_purchase', "oi"."points_earned_at_purchase", 'removed_by_agent', "oi"."removed_by_agent", 'removal_reason', "oi"."removal_reason") ORDER BY "oi"."created_at") FILTER (WHERE ("oi"."id" IS NOT NULL)) AS "items"
   FROM (((("public"."orders" "o"
     LEFT JOIN "public"."profiles" "p" ON (("p"."id" = "o"."user_id")))
     LEFT JOIN "public"."pickup_locations" "pl" ON (("pl"."id" = "o"."pickup_location_id")))
     LEFT JOIN "public"."order_items" "oi" ON (("oi"."order_id" = "o"."id")))
     LEFT JOIN "public"."products" "pr" ON (("pr"."id" = "oi"."product_id")))
  GROUP BY "o"."id", "p"."id", "pl"."id";



CREATE OR REPLACE TRIGGER "before_insert_orders" BEFORE INSERT ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."set_order_number"();



CREATE OR REPLACE TRIGGER "send-email-notification" AFTER INSERT ON "public"."notifications" FOR EACH ROW EXECUTE FUNCTION "supabase_functions"."http_request"('https://zudduouleeuqsoawbzmv.supabase.co/functions/v1/email-notify', 'POST', '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1ZGR1b3VsZWV1cXNvYXdiem12Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTk5MDQ4MywiZXhwIjoyMDgxNTY2NDgzfQ.wVMs3QNTQ9OE-A7pxaz4lVm1_NgEANgYrH7Qw-tWYRg"}', '{}', '5000');



CREATE OR REPLACE TRIGGER "send-onesignal-notification" AFTER INSERT ON "public"."notifications" FOR EACH ROW EXECUTE FUNCTION "supabase_functions"."http_request"('https://zudduouleeuqsoawbzmv.supabase.co/functions/v1/notify-user', 'POST', '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1ZGR1b3VsZWV1cXNvYXdiem12Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTk5MDQ4MywiZXhwIjoyMDgxNTY2NDgzfQ.wVMs3QNTQ9OE-A7pxaz4lVm1_NgEANgYrH7Qw-tWYRg"}', '{}', '5000');



CREATE OR REPLACE TRIGGER "send-sms-notification" AFTER INSERT ON "public"."notifications" FOR EACH ROW EXECUTE FUNCTION "supabase_functions"."http_request"('https://zudduouleeuqsoawbzmv.supabase.co/functions/v1/user-updates-sms', 'POST', '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1ZGR1b3VsZWV1cXNvYXdiem12Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTk5MDQ4MywiZXhwIjoyMDgxNTY2NDgzfQ.wVMs3QNTQ9OE-A7pxaz4lVm1_NgEANgYrH7Qw-tWYRg"}', '{}', '5000');



CREATE OR REPLACE TRIGGER "trg_complete_referral_on_first_order" AFTER UPDATE OF "status" ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."handle_referral_completion_on_order"();



CREATE OR REPLACE TRIGGER "trg_offer_notifications" AFTER INSERT ON "public"."product_offers" FOR EACH ROW EXECUTE FUNCTION "public"."offer_notification_trigger"();



CREATE OR REPLACE TRIGGER "trg_order_cash_pickup" AFTER UPDATE OF "payment_method", "payment_status" ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."process_order_cash_pickup_notification"();



CREATE OR REPLACE TRIGGER "trg_order_payment_success" AFTER UPDATE OF "payment_status" ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."process_order_payment_success_notification"();



CREATE OR REPLACE TRIGGER "trg_order_points" AFTER UPDATE OF "status" ON "public"."orders" FOR EACH ROW WHEN ((("new"."status" = 'completed'::"public"."order_status") AND ("old"."status" IS DISTINCT FROM "new"."status"))) EXECUTE FUNCTION "public"."order_points_trigger"();



CREATE OR REPLACE TRIGGER "trg_orders_notifications" AFTER INSERT OR UPDATE OF "status" ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."orders_notification_trigger"();



CREATE OR REPLACE TRIGGER "trg_prepay_notifications" AFTER INSERT OR UPDATE ON "public"."prepay_plans" FOR EACH ROW EXECUTE FUNCTION "public"."prepay_notifications_trigger"();



CREATE OR REPLACE TRIGGER "trg_referral_bonus" AFTER UPDATE ON "public"."referrals" FOR EACH ROW EXECUTE FUNCTION "public"."referral_bonus_trigger"();



CREATE OR REPLACE TRIGGER "trg_referral_notifications" AFTER INSERT OR UPDATE ON "public"."referrals" FOR EACH ROW EXECUTE FUNCTION "public"."referral_notifications_trigger"();



ALTER TABLE ONLY "public"."banner_products"
    ADD CONSTRAINT "banner_products_banner_id_fkey" FOREIGN KEY ("banner_id") REFERENCES "public"."banners"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."banner_products"
    ADD CONSTRAINT "banner_products_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id");



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."favorites"
    ADD CONSTRAINT "favorites_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."favorites"
    ADD CONSTRAINT "favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."membership_payments"
    ADD CONSTRAINT "membership_payments_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "public"."stripe_payments"("id");



ALTER TABLE ONLY "public"."membership_payments"
    ADD CONSTRAINT "membership_payments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_prepay_plan_id_fkey" FOREIGN KEY ("prepay_plan_id") REFERENCES "public"."prepay_plans"("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_alternative_items"
    ADD CONSTRAINT "order_alternative_items_product_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id");



ALTER TABLE ONLY "public"."order_alternative_items"
    ADD CONSTRAINT "order_alternative_items_request_fkey" FOREIGN KEY ("alternative_request_id") REFERENCES "public"."order_alternative_requests"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_alternative_requests"
    ADD CONSTRAINT "order_alternative_requests_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_alternative_requests"
    ADD CONSTRAINT "order_alternative_requests_order_item_id_fkey" FOREIGN KEY ("order_item_id") REFERENCES "public"."order_items"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_alternative_requests"
    ADD CONSTRAINT "order_alternative_requests_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."order_items"
    ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_items"
    ADD CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "public"."stripe_payments"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_pickup_location_id_fkey" FOREIGN KEY ("pickup_location_id") REFERENCES "public"."pickup_locations"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_processed_by_agent_id_fkey" FOREIGN KEY ("processed_by_agent_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."point_transactions"
    ADD CONSTRAINT "point_transactions_related_order_id_fkey" FOREIGN KEY ("related_order_id") REFERENCES "public"."orders"("id");



ALTER TABLE ONLY "public"."point_transactions"
    ADD CONSTRAINT "point_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."prepay_payments"
    ADD CONSTRAINT "prepay_payments_prepay_plan_id_fkey" FOREIGN KEY ("prepay_plan_id") REFERENCES "public"."prepay_plans"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."prepay_plans"
    ADD CONSTRAINT "prepay_plans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."product_inventory"
    ADD CONSTRAINT "product_inventory_location_fk" FOREIGN KEY ("pickup_location_id") REFERENCES "public"."pickup_locations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."product_inventory"
    ADD CONSTRAINT "product_inventory_product_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."product_offers"
    ADD CONSTRAINT "product_offers_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_tax_fk" FOREIGN KEY ("tax_id") REFERENCES "public"."taxes"("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_assigned_location_id_fkey" FOREIGN KEY ("assigned_location_id") REFERENCES "public"."pickup_locations"("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_default_pickup_location_id_fkey" FOREIGN KEY ("default_pickup_location_id") REFERENCES "public"."pickup_locations"("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_referee_id_fkey" FOREIGN KEY ("referee_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_referrer_id_fkey" FOREIGN KEY ("referrer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."stripe_payments"
    ADD CONSTRAINT "stripe_payments_membership_payments_id_fkey" FOREIGN KEY ("membership_payments_id") REFERENCES "public"."membership_payments"("id");



ALTER TABLE ONLY "public"."stripe_payments"
    ADD CONSTRAINT "stripe_payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id");



ALTER TABLE ONLY "public"."stripe_payments"
    ADD CONSTRAINT "stripe_payments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."webhook_logs"
    ADD CONSTRAINT "webhook_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



CREATE POLICY "Admin can insert new categories" ON "public"."categories" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admin can insert new notifications" ON "public"."notifications" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admin can insert new pickup locations" ON "public"."pickup_locations" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admin can insert new products" ON "public"."products" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admin can read  all orders" ON "public"."orders" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admin can read all categories" ON "public"."categories" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admin can read all membership payments" ON "public"."membership_payments" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admin can read all notifications" ON "public"."notifications" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admin can read all order_items" ON "public"."order_items" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admin can read all products" ON "public"."point_transactions" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admin can read all products" ON "public"."products" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admin can read all referrals" ON "public"."referrals" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admin can update all categories" ON "public"."categories" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admin can update all notifications" ON "public"."notifications" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admin can update all pickup locations" ON "public"."pickup_locations" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admin can update all products" ON "public"."products" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admin can update all referrals" ON "public"."referrals" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admin can view all pickup locations" ON "public"."pickup_locations" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admin_ReadOnly_BonusSchedule" ON "public"."prepay_bonus_schedule" FOR SELECT TO "authenticated" USING ("public"."is_admin"());



CREATE POLICY "Admins can add banner products" ON "public"."banner_products" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admins can add banners" ON "public"."banners" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admins can add brands" ON "public"."brands" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admins can add product_offers" ON "public"."product_offers" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admins can delete banner products" ON "public"."banner_products" FOR DELETE USING ("public"."is_admin"());



CREATE POLICY "Admins can delete product_inventory" ON "public"."product_inventory" FOR DELETE USING ("public"."is_admin"());



CREATE POLICY "Admins can insert product_inventory" ON "public"."product_inventory" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admins can insert taxes" ON "public"."taxes" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admins can manage membership config" ON "public"."membership_config" TO "authenticated" USING ("public"."is_admin"()) WITH CHECK (("public"."is_admin"() AND ("id" = 1)));



CREATE POLICY "Admins can manage referral config" ON "public"."referral_config" TO "authenticated" USING ("public"."is_admin"()) WITH CHECK (("public"."is_admin"() AND ("id" = 1)));



CREATE POLICY "Admins can read all stripe payments" ON "public"."stripe_payments" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admins can read all webhook logs" ON "public"."webhook_logs" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admins can update banner products" ON "public"."banner_products" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admins can update product_inventory" ON "public"."product_inventory" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admins can update taxes" ON "public"."taxes" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admins manage membership coupon" ON "public"."membership_coupon" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));



CREATE POLICY "Admins read all banners" ON "public"."banners" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admins read all brands" ON "public"."brands" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admins read all product_offers" ON "public"."product_offers" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admins read all profiles" ON "public"."profiles" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admins update all banners" ON "public"."banners" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admins update all brands" ON "public"."brands" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admins update all product_offers" ON "public"."product_offers" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admins update all profiles" ON "public"."profiles" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admins view all prepay payments" ON "public"."prepay_payments" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admins view all prepay plans" ON "public"."prepay_plans" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Agents can update order items" ON "public"."order_items" FOR UPDATE USING (("order_id" IN ( SELECT "o"."id"
   FROM ("public"."orders" "o"
     JOIN "public"."profiles" "p" ON (("p"."id" = "auth"."uid"())))
  WHERE ("o"."pickup_location_id" = "p"."assigned_location_id"))));



CREATE POLICY "Agents can view order items" ON "public"."order_items" FOR SELECT USING (("order_id" IN ( SELECT "o"."id"
   FROM ("public"."orders" "o"
     JOIN "public"."profiles" "p" ON (("p"."id" = "auth"."uid"())))
  WHERE ("o"."pickup_location_id" = "p"."assigned_location_id"))));



CREATE POLICY "Agents view own pickup location" ON "public"."pickup_locations" FOR SELECT USING ((("id" = ( SELECT "profiles"."assigned_location_id"
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'agent'::"public"."user_role")))) AND ("is_deleted" = false)));



CREATE POLICY "Anyone can view membership config" ON "public"."membership_config" FOR SELECT USING (true);



CREATE POLICY "Authenticated read active brands" ON "public"."brands" FOR SELECT TO "authenticated" USING ((("is_deleted" = false) AND ("is_active" = true)));



CREATE POLICY "Authenticated read active categories" ON "public"."categories" FOR SELECT TO "authenticated" USING ((("is_deleted" = false) AND ("is_active" = true)));



CREATE POLICY "Authenticated read active products" ON "public"."products" FOR SELECT TO "authenticated" USING ((("is_deleted" = false) AND ("is_active" = true)));



CREATE POLICY "Authenticated users read active banners" ON "public"."banners" FOR SELECT TO "authenticated" USING ((("is_deleted" = false) AND ("is_active" = true)));



CREATE POLICY "Authenticated users read active product offers" ON "public"."product_offers" FOR SELECT TO "authenticated" USING ((("is_active" = true) AND ("is_deleted" = false) AND ("start_date" <= "now"()) AND (("end_date" IS NULL) OR ("end_date" >= "now"()))));



CREATE POLICY "Authenticated users read active taxes" ON "public"."taxes" FOR SELECT TO "authenticated" USING (("is_active" = true));



CREATE POLICY "Authenticated users read banner products" ON "public"."banner_products" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Authenticated users read product inventory" ON "public"."product_inventory" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Customers manage cart" ON "public"."cart_items" USING ((("user_id" = "auth"."uid"()) AND (NOT "public"."is_blocked"())));



CREATE POLICY "Customers read own membership payments" ON "public"."membership_payments" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Customers read own order items" ON "public"."order_items" FOR SELECT USING ((("order_id" IN ( SELECT "orders"."id"
   FROM "public"."orders"
  WHERE ("orders"."user_id" = "auth"."uid"()))) AND (NOT "public"."is_blocked"())));



CREATE POLICY "Customers read own orders" ON "public"."orders" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Customers read own point transactions" ON "public"."point_transactions" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Customers read own prepay payments" ON "public"."prepay_payments" FOR SELECT USING (("prepay_plan_id" IN ( SELECT "prepay_plans"."id"
   FROM "public"."prepay_plans"
  WHERE ("prepay_plans"."user_id" = "auth"."uid"()))));



CREATE POLICY "Customers read own referrals" ON "public"."referrals" FOR SELECT TO "authenticated" USING (("referrer_id" = "auth"."uid"()));



CREATE POLICY "Customers view all active pickup locations" ON "public"."pickup_locations" FOR SELECT USING (((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'customer'::"public"."user_role")))) AND ("is_deleted" = false) AND ("is_active" = true)));



CREATE POLICY "Customers view own prepay plans" ON "public"."prepay_plans" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Members can create orders" ON "public"."orders" FOR INSERT WITH CHECK ((("user_id" = "auth"."uid"()) AND (EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."membership_status" = 'active'::"public"."membership_status")))) AND (NOT "public"."is_blocked"())));



CREATE POLICY "Public read products" ON "public"."products" FOR SELECT USING (("is_deleted" = false));



CREATE POLICY "Users can read own profile" ON "public"."profiles" FOR SELECT TO "authenticated" USING (("id" = "auth"."uid"()));



CREATE POLICY "Users manage own favorites" ON "public"."favorites" USING ((("user_id" = "auth"."uid"()) AND (NOT "public"."is_blocked"()))) WITH CHECK ((("user_id" = "auth"."uid"()) AND (NOT "public"."is_blocked"())));



CREATE POLICY "Users read own notifications" ON "public"."notifications" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users read own referrals" ON "public"."referrals" FOR SELECT USING ((("referrer_id" = "auth"."uid"()) OR ("referee_id" = "auth"."uid"())));



ALTER TABLE "public"."banner_products" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."banners" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."brands" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."cart_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."categories" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."favorites" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."membership_config" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."membership_coupon" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."membership_payments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."order_alternative_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."order_alternative_requests" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."order_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."orders" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."pickup_locations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."point_transactions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."prepay_bonus_schedule" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."prepay_payments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."prepay_plans" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."product_inventory" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."product_offers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."products" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."referral_config" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."referrals" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."stripe_payments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."taxes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."webhook_logs" ENABLE ROW LEVEL SECURITY;




ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";






ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."orders";









GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";















































































































































































































REVOKE ALL ON FUNCTION "public"."activate_regular_membership"("p_user_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."activate_regular_membership"("p_user_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."add_points"("p_user_id" "uuid", "p_amount" integer, "p_type" "public"."point_transaction_type", "p_order_id" "uuid", "p_description" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."add_points"("p_user_id" "uuid", "p_amount" integer, "p_type" "public"."point_transaction_type", "p_order_id" "uuid", "p_description" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."agent_cancel_stale_confirmed_order"("p_order_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."agent_cancel_stale_confirmed_order"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."agent_cancel_stale_confirmed_order"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."agent_cancel_stale_confirmed_order"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."agent_trigger_pickup_notification"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."agent_trigger_pickup_notification"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."agent_trigger_pickup_notification"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."agent_update_order_status"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."agent_update_order_status"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."agent_update_order_status"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."agent_update_order_status_old"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."agent_update_order_status_old"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."agent_update_order_status_old"("p_order_id" "uuid", "p_new_status" "public"."order_status", "p_reason" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."apply_coupon"("p_coupon_code" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."apply_coupon"("p_coupon_code" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."apply_coupon"("p_coupon_code" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."assert_not_blocked"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."assert_not_blocked"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."auto_expire_memberships"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."auto_expire_memberships"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."cancel_order_by_customer"("p_order_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."cancel_order_by_customer"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."cancel_order_by_customer"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."cancel_order_by_customer"("p_order_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."create_notification"("p_user_id" "uuid", "p_event" "public"."notification_event", "p_message" "text", "p_order_id" "uuid", "p_prepay_plan_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."create_notification"("p_user_id" "uuid", "p_event" "public"."notification_event", "p_message" "text", "p_order_id" "uuid", "p_prepay_plan_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."create_notification"("p_user_id" "uuid", "p_event" "public"."notification_event", "p_message" "text", "p_order_id" "uuid", "p_prepay_plan_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."generate_order_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."generate_order_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."generate_order_number"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_admin_dashboard_insights"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_admin_dashboard_insights"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_admin_dashboard_insights"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_agent_available_products"("p_search" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_agent_available_products"("p_search" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_agent_available_products"("p_search" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_agent_order_detail"("p_order_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_agent_order_detail"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_agent_order_detail"("p_order_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_agent_orders"("p_status" "public"."order_status") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_agent_orders"("p_status" "public"."order_status") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_agent_orders"("p_status" "public"."order_status") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_agent_report"("p_date_from" "date", "p_date_to" "date", "p_agent_id" "uuid", "p_location_id" "uuid", "p_page" integer, "p_page_size" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_agent_report"("p_date_from" "date", "p_date_to" "date", "p_agent_id" "uuid", "p_location_id" "uuid", "p_page" integer, "p_page_size" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_agent_report"("p_date_from" "date", "p_date_to" "date", "p_agent_id" "uuid", "p_location_id" "uuid", "p_page" integer, "p_page_size" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_all_brands"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_all_brands"() TO "anon";
GRANT ALL ON FUNCTION "public"."get_all_brands"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_all_brands"() TO "service_role";



GRANT ALL ON FUNCTION "public"."get_all_pickup_locations"() TO "anon";
GRANT ALL ON FUNCTION "public"."get_all_pickup_locations"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_all_pickup_locations"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_checkout_details"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_checkout_details"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_checkout_details"() TO "service_role";



GRANT ALL ON FUNCTION "public"."get_home_data_v1"("p_location_id" "uuid", "p_category_id" "uuid", "p_search" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."get_home_data_v1"("p_location_id" "uuid", "p_category_id" "uuid", "p_search" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_home_data_v1"("p_location_id" "uuid", "p_category_id" "uuid", "p_search" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_membership_report"("p_interval" "text", "p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_membership_type" "text", "p_membership_status" "text", "p_page" integer, "p_page_size" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_membership_report"("p_interval" "text", "p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_membership_type" "text", "p_membership_status" "text", "p_page" integer, "p_page_size" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_membership_report"("p_interval" "text", "p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_membership_type" "text", "p_membership_status" "text", "p_page" integer, "p_page_size" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_my_cart_with_offers"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_my_cart_with_offers"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_my_cart_with_offers"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_points_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_transaction_type" "text", "p_page" integer, "p_page_size" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_points_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_transaction_type" "text", "p_page" integer, "p_page_size" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_points_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_transaction_type" "text", "p_page" integer, "p_page_size" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_product_detail"("p_product_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_product_detail"("p_product_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_product_detail"("p_product_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_product_offer_price"("p_product_id" "uuid", "p_location_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_product_offer_price"("p_product_id" "uuid", "p_location_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_product_offer_price"("p_product_id" "uuid", "p_location_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_product_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_category_id" "uuid", "p_brand_id" "uuid", "p_page" integer, "p_page_size" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_product_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_category_id" "uuid", "p_brand_id" "uuid", "p_page" integer, "p_page_size" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_product_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_category_id" "uuid", "p_brand_id" "uuid", "p_page" integer, "p_page_size" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_products_brand"("p_brand_id" "uuid", "p_search" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_products_brand"("p_brand_id" "uuid", "p_search" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."get_products_brand"("p_brand_id" "uuid", "p_search" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_products_brand"("p_brand_id" "uuid", "p_search" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_products_by_banner"("p_banner_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_products_by_banner"("p_banner_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_products_by_banner"("p_banner_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_products_categories"("p_category_id" "uuid", "p_search" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_products_categories"("p_category_id" "uuid", "p_search" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_products_categories"("p_category_id" "uuid", "p_search" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_profile"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_profile"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_profile"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_sales_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_status" "text", "p_payment_method" "text", "p_page" integer, "p_page_size" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_sales_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_status" "text", "p_payment_method" "text", "p_page" integer, "p_page_size" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_sales_report"("p_date_from" "date", "p_date_to" "date", "p_location_id" "uuid", "p_status" "text", "p_payment_method" "text", "p_page" integer, "p_page_size" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_today_notifications"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_today_notifications"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_today_notifications"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_user_order_detail"("p_order_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_user_order_detail"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_user_order_detail"("p_order_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_user_orders"("p_status" "public"."order_status") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_user_orders"("p_status" "public"."order_status") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_user_orders"("p_status" "public"."order_status") TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_user_points_summary"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_user_points_summary"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_user_points_summary"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_user_role"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_user_role"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_user_role"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."handle_email_verification_update"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."handle_email_verification_update"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."handle_new_user"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."handle_referral_completion_on_order"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."handle_referral_completion_on_order"() TO "service_role";



GRANT ALL ON FUNCTION "public"."is_admin"() TO "anon";
GRANT ALL ON FUNCTION "public"."is_admin"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."is_admin"() TO "service_role";



GRANT ALL ON FUNCTION "public"."is_blocked"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."is_blocked"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."mark_notification_as_read"("p_notification_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."mark_notification_as_read"("p_notification_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."mark_notification_as_read"("p_notification_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."modify_confirmed_order_payment_method"("p_order_id" "uuid", "p_new_payment_method" "public"."payment_method") TO "anon";
GRANT ALL ON FUNCTION "public"."modify_confirmed_order_payment_method"("p_order_id" "uuid", "p_new_payment_method" "public"."payment_method") TO "authenticated";
GRANT ALL ON FUNCTION "public"."modify_confirmed_order_payment_method"("p_order_id" "uuid", "p_new_payment_method" "public"."payment_method") TO "service_role";



REVOKE ALL ON FUNCTION "public"."offer_notification_trigger"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."offer_notification_trigger"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."order_points_trigger"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."order_points_trigger"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."orders_notification_trigger"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."orders_notification_trigger"() TO "service_role";



GRANT ALL ON FUNCTION "public"."pay_confirmed_order_with_points"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."pay_confirmed_order_with_points"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."pay_confirmed_order_with_points"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."place_order"() TO "anon";
GRANT ALL ON FUNCTION "public"."place_order"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."place_order"() TO "service_role";



GRANT ALL ON FUNCTION "public"."place_order_old"("p_payment_method" "public"."payment_method") TO "anon";
GRANT ALL ON FUNCTION "public"."place_order_old"("p_payment_method" "public"."payment_method") TO "authenticated";
GRANT ALL ON FUNCTION "public"."place_order_old"("p_payment_method" "public"."payment_method") TO "service_role";



REVOKE ALL ON FUNCTION "public"."prepay_notifications_trigger"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."prepay_notifications_trigger"() TO "service_role";



GRANT ALL ON FUNCTION "public"."process_order_cash_pickup_notification"() TO "anon";
GRANT ALL ON FUNCTION "public"."process_order_cash_pickup_notification"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."process_order_cash_pickup_notification"() TO "service_role";



GRANT ALL ON FUNCTION "public"."process_order_payment_success_notification"() TO "anon";
GRANT ALL ON FUNCTION "public"."process_order_payment_success_notification"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."process_order_payment_success_notification"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."process_weekly_prepay_bonus"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."process_weekly_prepay_bonus"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."promote_user_to_agent"("p_user_id" "uuid", "p_location_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."promote_user_to_agent"("p_user_id" "uuid", "p_location_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."recalculate_order_total"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."recalculate_order_total"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."recalculate_order_total"("p_order_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."referral_bonus_trigger"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."referral_bonus_trigger"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."referral_notifications_trigger"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."referral_notifications_trigger"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."register_customer_v2"("p_first_name" "text", "p_last_name" "text", "p_gender" "public"."gender_type", "p_email" "text", "p_nationality" "text", "p_state" "text", "p_city" "text", "p_address" "text", "p_postal_code" "text", "p_location_id" "uuid", "p_referral_code" "text", "p_coupon_code" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."register_customer_v2"("p_first_name" "text", "p_last_name" "text", "p_gender" "public"."gender_type", "p_email" "text", "p_nationality" "text", "p_state" "text", "p_city" "text", "p_address" "text", "p_postal_code" "text", "p_location_id" "uuid", "p_referral_code" "text", "p_coupon_code" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."register_customer_v2"("p_first_name" "text", "p_last_name" "text", "p_gender" "public"."gender_type", "p_email" "text", "p_nationality" "text", "p_state" "text", "p_city" "text", "p_address" "text", "p_postal_code" "text", "p_location_id" "uuid", "p_referral_code" "text", "p_coupon_code" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."resolve_alternative_product"("p_request_id" "uuid", "p_action" "text", "p_chosen_item_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."resolve_alternative_product"("p_request_id" "uuid", "p_action" "text", "p_chosen_item_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."resolve_alternative_product"("p_request_id" "uuid", "p_action" "text", "p_chosen_item_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."resolve_alternative_product_old"("p_request_id" "uuid", "p_action" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."resolve_alternative_product_old"("p_request_id" "uuid", "p_action" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."resolve_alternative_product_old"("p_request_id" "uuid", "p_action" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."restore_failed_order_to_cart"("p_order_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."restore_failed_order_to_cart"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."set_order_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_order_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_order_number"() TO "service_role";



GRANT ALL ON FUNCTION "public"."settle_confirmed_order"("p_order_id" "uuid", "p_target_method" "public"."payment_method") TO "anon";
GRANT ALL ON FUNCTION "public"."settle_confirmed_order"("p_order_id" "uuid", "p_target_method" "public"."payment_method") TO "authenticated";
GRANT ALL ON FUNCTION "public"."settle_confirmed_order"("p_order_id" "uuid", "p_target_method" "public"."payment_method") TO "service_role";



GRANT ALL ON FUNCTION "public"."suggest_alternative_products"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."suggest_alternative_products"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."suggest_alternative_products"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."suggest_alternative_products_old"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."suggest_alternative_products_old"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."suggest_alternative_products_old"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggestions" "jsonb", "p_note" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."update_user_default_location"("p_location_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."update_user_default_location"("p_location_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_user_default_location"("p_location_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."upsert_product_with_inventory"("p_id" "uuid", "p_name_en" "text", "p_name_fr" "text", "p_brand_id" "uuid", "p_category_id" "uuid", "p_quantity_label" "text", "p_image_url" "text", "p_tax_id" "uuid", "p_is_active" boolean, "p_inventory" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."upsert_product_with_inventory"("p_id" "uuid", "p_name_en" "text", "p_name_fr" "text", "p_brand_id" "uuid", "p_category_id" "uuid", "p_quantity_label" "text", "p_image_url" "text", "p_tax_id" "uuid", "p_is_active" boolean, "p_inventory" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."upsert_product_with_inventory"("p_id" "uuid", "p_name_en" "text", "p_name_fr" "text", "p_brand_id" "uuid", "p_category_id" "uuid", "p_quantity_label" "text", "p_image_url" "text", "p_tax_id" "uuid", "p_is_active" boolean, "p_inventory" "jsonb") TO "service_role";



REVOKE ALL ON FUNCTION "public"."validate_membership_coupon"("p_coupon_code" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."validate_membership_coupon"("p_coupon_code" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."validate_membership_coupon"("p_coupon_code" "text") TO "service_role";






























GRANT ALL ON TABLE "public"."banner_products" TO "anon";
GRANT ALL ON TABLE "public"."banner_products" TO "authenticated";
GRANT ALL ON TABLE "public"."banner_products" TO "service_role";



GRANT ALL ON TABLE "public"."banners" TO "anon";
GRANT ALL ON TABLE "public"."banners" TO "authenticated";
GRANT ALL ON TABLE "public"."banners" TO "service_role";



GRANT ALL ON TABLE "public"."brands" TO "anon";
GRANT ALL ON TABLE "public"."brands" TO "authenticated";
GRANT ALL ON TABLE "public"."brands" TO "service_role";



GRANT ALL ON TABLE "public"."cart_items" TO "anon";
GRANT ALL ON TABLE "public"."cart_items" TO "authenticated";
GRANT ALL ON TABLE "public"."cart_items" TO "service_role";



GRANT ALL ON TABLE "public"."categories" TO "anon";
GRANT ALL ON TABLE "public"."categories" TO "authenticated";
GRANT ALL ON TABLE "public"."categories" TO "service_role";



GRANT ALL ON TABLE "public"."favorites" TO "anon";
GRANT ALL ON TABLE "public"."favorites" TO "authenticated";
GRANT ALL ON TABLE "public"."favorites" TO "service_role";



GRANT ALL ON TABLE "public"."membership_config" TO "anon";
GRANT ALL ON TABLE "public"."membership_config" TO "authenticated";
GRANT ALL ON TABLE "public"."membership_config" TO "service_role";



GRANT ALL ON TABLE "public"."membership_coupon" TO "anon";
GRANT ALL ON TABLE "public"."membership_coupon" TO "authenticated";
GRANT ALL ON TABLE "public"."membership_coupon" TO "service_role";



GRANT ALL ON SEQUENCE "public"."membership_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."membership_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."membership_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."membership_payments" TO "anon";
GRANT ALL ON TABLE "public"."membership_payments" TO "authenticated";
GRANT ALL ON TABLE "public"."membership_payments" TO "service_role";



GRANT ALL ON TABLE "public"."notifications" TO "anon";
GRANT ALL ON TABLE "public"."notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."notifications" TO "service_role";



GRANT ALL ON TABLE "public"."order_alternative_items" TO "anon";
GRANT ALL ON TABLE "public"."order_alternative_items" TO "authenticated";
GRANT ALL ON TABLE "public"."order_alternative_items" TO "service_role";



GRANT ALL ON TABLE "public"."order_alternative_requests" TO "anon";
GRANT ALL ON TABLE "public"."order_alternative_requests" TO "authenticated";
GRANT ALL ON TABLE "public"."order_alternative_requests" TO "service_role";



GRANT ALL ON TABLE "public"."order_items" TO "anon";
GRANT ALL ON TABLE "public"."order_items" TO "authenticated";
GRANT ALL ON TABLE "public"."order_items" TO "service_role";



GRANT ALL ON TABLE "public"."orders" TO "anon";
GRANT ALL ON TABLE "public"."orders" TO "authenticated";
GRANT ALL ON TABLE "public"."orders" TO "service_role";



GRANT ALL ON TABLE "public"."pickup_locations" TO "anon";
GRANT ALL ON TABLE "public"."pickup_locations" TO "authenticated";
GRANT ALL ON TABLE "public"."pickup_locations" TO "service_role";



GRANT ALL ON TABLE "public"."products" TO "anon";
GRANT ALL ON TABLE "public"."products" TO "authenticated";
GRANT ALL ON TABLE "public"."products" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."order_details" TO "anon";
GRANT ALL ON TABLE "public"."order_details" TO "authenticated";
GRANT ALL ON TABLE "public"."order_details" TO "service_role";



GRANT ALL ON TABLE "public"."order_details_view" TO "anon";
GRANT ALL ON TABLE "public"."order_details_view" TO "authenticated";
GRANT ALL ON TABLE "public"."order_details_view" TO "service_role";



GRANT ALL ON TABLE "public"."point_transactions" TO "anon";
GRANT ALL ON TABLE "public"."point_transactions" TO "authenticated";
GRANT ALL ON TABLE "public"."point_transactions" TO "service_role";



GRANT ALL ON TABLE "public"."points_by_pickup_location" TO "anon";
GRANT ALL ON TABLE "public"."points_by_pickup_location" TO "authenticated";
GRANT ALL ON TABLE "public"."points_by_pickup_location" TO "service_role";



GRANT ALL ON TABLE "public"."points_sold_by_brand_location" TO "anon";
GRANT ALL ON TABLE "public"."points_sold_by_brand_location" TO "authenticated";
GRANT ALL ON TABLE "public"."points_sold_by_brand_location" TO "service_role";



GRANT ALL ON TABLE "public"."prepay_bonus_schedule" TO "anon";
GRANT ALL ON TABLE "public"."prepay_bonus_schedule" TO "authenticated";
GRANT ALL ON TABLE "public"."prepay_bonus_schedule" TO "service_role";



GRANT ALL ON TABLE "public"."prepay_payments" TO "anon";
GRANT ALL ON TABLE "public"."prepay_payments" TO "authenticated";
GRANT ALL ON TABLE "public"."prepay_payments" TO "service_role";



GRANT ALL ON TABLE "public"."prepay_plans" TO "anon";
GRANT ALL ON TABLE "public"."prepay_plans" TO "authenticated";
GRANT ALL ON TABLE "public"."prepay_plans" TO "service_role";



GRANT ALL ON TABLE "public"."product_inventory" TO "anon";
GRANT ALL ON TABLE "public"."product_inventory" TO "authenticated";
GRANT ALL ON TABLE "public"."product_inventory" TO "service_role";



GRANT ALL ON TABLE "public"."product_offers" TO "anon";
GRANT ALL ON TABLE "public"."product_offers" TO "authenticated";
GRANT ALL ON TABLE "public"."product_offers" TO "service_role";



GRANT ALL ON TABLE "public"."referral_config" TO "anon";
GRANT ALL ON TABLE "public"."referral_config" TO "authenticated";
GRANT ALL ON TABLE "public"."referral_config" TO "service_role";



GRANT ALL ON TABLE "public"."referrals" TO "anon";
GRANT ALL ON TABLE "public"."referrals" TO "authenticated";
GRANT ALL ON TABLE "public"."referrals" TO "service_role";



GRANT ALL ON TABLE "public"."stripe_payments" TO "anon";
GRANT ALL ON TABLE "public"."stripe_payments" TO "authenticated";
GRANT ALL ON TABLE "public"."stripe_payments" TO "service_role";



GRANT ALL ON TABLE "public"."taxes" TO "anon";
GRANT ALL ON TABLE "public"."taxes" TO "authenticated";
GRANT ALL ON TABLE "public"."taxes" TO "service_role";



GRANT ALL ON TABLE "public"."webhook_logs" TO "anon";
GRANT ALL ON TABLE "public"."webhook_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."webhook_logs" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";































