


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



CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";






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
    'female'
);


ALTER TYPE "public"."gender_type" OWNER TO "postgres";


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
    'pickup_ready',
    'order_completed',
    'points_earned',
    'weekly_prepay_points',
    'prepay_joined',
    'prepay_cancelled',
    'prepay_end_options',
    'alternative_suggested'
);


ALTER TYPE "public"."notification_event" OWNER TO "postgres";


CREATE TYPE "public"."order_status" AS ENUM (
    'pending',
    'confirmed_by_agent',
    'completed',
    'cancelled'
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


CREATE TYPE "public"."user_role" AS ENUM (
    'customer',
    'agent',
    'admin'
);


ALTER TYPE "public"."user_role" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."accept_alternative_product"("p_request_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_order_id uuid;
  v_product_id uuid;
  v_quantity int;
BEGIN
  /* ----------------------------------------
     1️⃣ Validate request ownership & status
  ---------------------------------------- */
  SELECT
    oar.order_id,
    oar.suggested_product_id,
    oar.suggested_quantity
  INTO
    v_order_id,
    v_product_id,
    v_quantity
  FROM order_alternative_requests oar
  JOIN orders o ON o.id = oar.order_id
  WHERE oar.id = p_request_id
    AND oar.status = 'pending'
    AND o.user_id = auth.uid();

  IF v_order_id IS NULL THEN
    RAISE EXCEPTION 'Invalid or unauthorized alternative request';
  END IF;

  /* ----------------------------------------
     2️⃣ Add suggested product to order
  ---------------------------------------- */
  INSERT INTO order_items (
    order_id,
    product_id,
    quantity,
    price_at_purchase,
    points_earned_at_purchase
  )
  SELECT
    v_order_id,
    p.id,
    v_quantity,
    p.price,
    p.points_earned
  FROM products p
  WHERE p.id = v_product_id;

  /* ----------------------------------------
     3️⃣ Mark request as resolved
  ---------------------------------------- */
  UPDATE order_alternative_requests
  SET
    status = 'resolved',
    updated_at = now()
  WHERE id = p_request_id;

END;
$$;


ALTER FUNCTION "public"."accept_alternative_product"("p_request_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."activate_regular_membership"("p_user_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  -- ✅ Only customers can activate membership
  IF NOT EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = p_user_id
      AND role = 'customer'
  ) THEN
    RAISE EXCEPTION 'Only customers can activate membership';
  END IF;

  -- ✅ Idempotent: do nothing if already active
  IF EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = p_user_id
      AND membership_status = 'active'
  ) THEN
    RETURN;
  END IF;

  -- ✅ Activate regular membership
  UPDATE profiles
  SET
    membership_type = 'regular',
    membership_status = 'active',
    membership_start_date = CURRENT_DATE,
    membership_end_date = CURRENT_DATE + INTERVAL '12 months'
  WHERE id = p_user_id;
END;
$$;


ALTER FUNCTION "public"."activate_regular_membership"("p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."add_alternative_product"("p_request_id" "uuid", "p_new_product_id" "uuid", "p_quantity" integer DEFAULT 1) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_order_id UUID;
BEGIN
  -- Validate request belongs to user and is pending
  SELECT order_id INTO v_order_id
  FROM order_alternative_requests
  WHERE id = p_request_id
    AND status = 'pending'
    AND order_id IN (
      SELECT id FROM orders WHERE user_id = auth.uid()
    );

  IF v_order_id IS NULL THEN
    RAISE EXCEPTION 'Invalid or unauthorized alternative request';
  END IF;

  -- Add new order item
  INSERT INTO order_items (
    order_id,
    product_id,
    quantity,
    price_at_purchase,
    points_earned_at_purchase
  )
  SELECT
    v_order_id,
    p.id,
    p_quantity,
    p.price,
    p.points_earned
  FROM products p
  WHERE p.id = p_new_product_id;

  -- Mark request resolved
  UPDATE order_alternative_requests
  SET
    status = 'resolved',
    updated_at = now()
  WHERE id = p_request_id;
END;
$$;


ALTER FUNCTION "public"."add_alternative_product"("p_request_id" "uuid", "p_new_product_id" "uuid", "p_quantity" integer) OWNER TO "postgres";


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


CREATE OR REPLACE FUNCTION "public"."can_login_as"("expected_role" "text", "user_email" "text") RETURNS boolean
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    AS $$
begin
  return exists (
    select 1
    from profiles p
    join auth.users u on u.id = p.id
    where u.email = user_email
      and p.role = expected_role::user_role
  );
exception
  when invalid_text_representation then
    return false;
end;
$$;


ALTER FUNCTION "public"."can_login_as"("expected_role" "text", "user_email" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text" DEFAULT NULL::"text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_role user_role;
  v_status order_status;
  v_user_id uuid := auth.uid();
BEGIN
  -- Get user role
  SELECT role INTO v_role
  FROM profiles
  WHERE id = v_user_id;

  -- Get order status
  SELECT status INTO v_status
  FROM orders
  WHERE id = p_order_id;

  IF v_status = 'completed' THEN
    RAISE EXCEPTION 'Completed orders cannot be cancelled';
  END IF;

  -- Customer rules
  IF v_role = 'customer' AND v_status <> 'pending' THEN
    RAISE EXCEPTION 'Customers can cancel only pending orders';
  END IF;

  -- Agent rules
  IF v_role = 'agent' AND v_status NOT IN ('pending', 'confirmed_by_agent') THEN
    RAISE EXCEPTION 'Agent cannot cancel this order';
  END IF;

  UPDATE orders
  SET
    status = 'cancelled',
    cancelled_at = now(),
    cancelled_by = v_user_id,
    cancellation_reason = p_reason
  WHERE id = p_order_id;

  -- Optional: notify customer
  PERFORM create_notification(
    (SELECT user_id FROM orders WHERE id = p_order_id),
    'order_completed', -- or create new enum: order_cancelled
    'Your order has been cancelled.',
    p_order_id,
    NULL
  );
END;
$$;


ALTER FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") OWNER TO "postgres";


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


CREATE OR REPLACE FUNCTION "public"."deduct_stock_on_confirm"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  r RECORD;
BEGIN
  IF NEW.status = 'confirmed_by_agent'
     AND OLD.status IS DISTINCT FROM NEW.status THEN

    FOR r IN
      SELECT product_id, quantity
      FROM order_items
      WHERE order_id = NEW.id
        AND removed_by_agent = false
    LOOP
      UPDATE products
      SET stock_quantity = stock_quantity - r.quantity
      WHERE id = r.product_id
        AND stock_quantity >= r.quantity;
    END LOOP;

  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."deduct_stock_on_confirm"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."generate_order_number"() RETURNS "text"
    LANGUAGE "plpgsql"
    AS $$
begin
  return 'ORD-' || to_char(now(), 'YYYYMMDD') || '-' ||
         upper(substring(gen_random_uuid()::text, 1, 6));
end;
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
    AS $$
  select role
  from profiles
  where id = auth.uid();
$$;


ALTER FUNCTION "public"."get_user_role"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    role,
    membership_type,
    membership_status,
    total_points
  )
  VALUES (
    NEW.id,
    'customer',
    'none',
    'pending_payment',
    0
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_admin"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;


ALTER FUNCTION "public"."is_admin"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."is_admin"() IS 'Returns true if the current authenticated user has admin role.';



CREATE OR REPLACE FUNCTION "public"."order_points_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  earned INTEGER;
BEGIN
  SELECT COALESCE(SUM(points_earned_at_purchase * quantity), 0)
  INTO earned
  FROM order_items
  WHERE order_id = NEW.id;

  PERFORM add_points(
    NEW.user_id,
    earned,
    'purchase_earned',
    NEW.id,
    'Points earned from completed order'
  );

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."order_points_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."orders_notification_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN

  -- Order confirmed → customer
  IF TG_OP = 'UPDATE'
     AND NEW.status = 'confirmed_by_agent'
     AND OLD.status IS DISTINCT FROM NEW.status THEN

    PERFORM create_notification(
      NEW.user_id,
      'order_confirmed',
      'Your order has been confirmed by the pickup location.',
      NEW.id,
      NULL
    );
  END IF;

  -- Order completed → customer
  IF TG_OP = 'UPDATE'
     AND NEW.status = 'completed'
     AND OLD.status IS DISTINCT FROM NEW.status THEN

    PERFORM create_notification(
      NEW.user_id,
      'order_completed',
      'Your order has been completed.',
      NEW.id,
      NULL
    );
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."orders_notification_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."pay_with_points"("p_order_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $_$
DECLARE
  v_agent_id uuid := auth.uid();
  v_customer_id uuid;
  v_order_total numeric(10,2);
  v_required_points integer;
  v_available_points integer;
BEGIN
  /* ----------------------------------------
     1️⃣ Validate agent & order ownership
  ---------------------------------------- */
  SELECT o.user_id, o.total_amount
  INTO v_customer_id, v_order_total
  FROM orders o
  JOIN profiles a ON a.id = v_agent_id
  WHERE o.id = p_order_id
    AND a.role = 'agent'
    AND o.pickup_location_id = a.assigned_location_id
    AND o.status IN ('pending', 'confirmed_by_agent');

  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized or invalid order';
  END IF;

  /* ----------------------------------------
     2️⃣ Convert amount → required points
        (100 pts = $1)
  ---------------------------------------- */
  v_required_points := (v_order_total * 100)::int;

  /* ----------------------------------------
     3️⃣ Check customer balance
  ---------------------------------------- */
  SELECT total_points
  INTO v_available_points
  FROM profiles
  WHERE id = v_customer_id
  FOR UPDATE;

  IF v_available_points < v_required_points THEN
    RAISE EXCEPTION 'Insufficient points for full payment';
  END IF;

  /* ----------------------------------------
     4️⃣ Deduct points (ledger + balance)
  ---------------------------------------- */
  UPDATE profiles
  SET total_points = total_points - v_required_points
  WHERE id = v_customer_id;

  INSERT INTO point_transactions (
    user_id,
    point,
    transaction_type,
    related_order_id,
    description
  )
  VALUES (
    v_customer_id,
    -v_required_points,
    'redeemed_for_purchase',
    p_order_id,
    'Redeemed points for POS order payment'
  );

  /* ----------------------------------------
     5️⃣ Mark order as paid & completed
  ---------------------------------------- */
  UPDATE orders
  SET
    payment_method = 'points',
    total_points_redeemed = v_required_points,
    status = 'completed'
  WHERE id = p_order_id;

  -- 🔔 order_points_trigger will now
  --     add earned points automatically

END;
$_$;


ALTER FUNCTION "public"."pay_with_points"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."place_order"("p_pickup_location_id" "uuid", "p_payment_method" "public"."payment_method", "p_items" "jsonb") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$declare
  v_order_id uuid;
  v_order_number text;
  v_total numeric := 0;
  r jsonb;
begin
  /* ----------------------------------------
     1️⃣ Membership check (RLS-safe)
  ---------------------------------------- */
  -- if not exists (
  --   select 1
  --   from profiles
  --   where id = auth.uid()
  --     and membership_status = 'active'
  -- ) then
  --   raise exception 'Active membership required to place order';
  -- end if;

  /* ----------------------------------------
     2️⃣ Create order
  ---------------------------------------- */
  insert into orders (
    user_id,
    pickup_location_id,
    payment_method,
    status
  )
  values (
    auth.uid(),
    p_pickup_location_id,
    p_payment_method,
    'pending'
  )
  returning id, order_number
  into v_order_id, v_order_number;

  /* ----------------------------------------
     3️⃣ Insert order items
  ---------------------------------------- */
  for r in
    select * from jsonb_array_elements(p_items)
  loop
    insert into order_items (
      order_id,
      product_id,
      quantity,
      price_at_purchase,
      points_earned_at_purchase
    )
    select
      v_order_id,
      p.id,
      (r->>'quantity')::int,
      p.price,
      p.points_earned
    from products p
    where p.id = (r->>'product_id')::uuid;

    v_total := v_total +
      (
        select price * (r->>'quantity')::int
        from products
        where id = (r->>'product_id')::uuid
      );
  end loop;

  /* ----------------------------------------
     4️⃣ Update order total
  ---------------------------------------- */
  update orders
  set total_amount = v_total
  where id = v_order_id;

  /* ----------------------------------------
     5️⃣ Return order details
  ---------------------------------------- */
  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total_amount', v_total,
    'status', 'pending'
  );
end;$$;


ALTER FUNCTION "public"."place_order"("p_pickup_location_id" "uuid", "p_payment_method" "public"."payment_method", "p_items" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."prepay_notifications_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql"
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


CREATE OR REPLACE FUNCTION "public"."referral_bonus_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    PERFORM add_points(
      NEW.referrer_id,
      NEW.bonus_points_awarded,
      'referral_bonus',
      NULL,
      'Referral bonus awarded'
    );
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."referral_bonus_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_order_number"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if new.order_number is null then
    new.order_number := generate_order_number();
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."set_order_number"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."suggest_alternative_product"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggested_product_id" "uuid", "p_quantity" integer, "p_note" "text" DEFAULT NULL::"text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_customer_id uuid;
BEGIN
  /* ----------------------------------------
     1️⃣ Validate agent & order ownership
  ---------------------------------------- */
  SELECT o.user_id
  INTO v_customer_id
  FROM orders o
  JOIN profiles a ON a.id = auth.uid()
  WHERE o.id = p_order_id
    AND a.role = 'agent'
    AND o.pickup_location_id = a.assigned_location_id;

  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  /* ----------------------------------------
     2️⃣ Create alternative suggestion
  ---------------------------------------- */
  INSERT INTO order_alternative_requests (
    order_id,
    order_item_id,
    suggested_product_id,
    suggested_quantity,
    requested_by,
    note
  )
  VALUES (
    p_order_id,
    p_order_item_id,
    p_suggested_product_id,
    p_quantity,
    auth.uid(),
    p_note
  );

  /* ----------------------------------------
     3️⃣ Notify customer
  ---------------------------------------- */
  PERFORM create_notification(
    v_customer_id,
    'alternative_suggested',  -- 👉 YOU SHOULD ADD THIS ENUM
    'An alternative product has been suggested for your order.',
    p_order_id,
    NULL
  );
END;
$$;


ALTER FUNCTION "public"."suggest_alternative_product"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggested_product_id" "uuid", "p_quantity" integer, "p_note" "text") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."banners" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "title" "text" NOT NULL,
    "image" "text" NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "is_deleted" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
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
    "currency" "text" DEFAULT 'USD'::"text",
    "payment_provider" "text",
    "provider_payment_id" "text",
    "status" "public"."payment_status" DEFAULT 'initiated'::"public"."payment_status",
    "auto_renew" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."membership_payments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "event" "public"."notification_event" NOT NULL,
    "message" "text" NOT NULL,
    "order_id" "uuid",
    "prepay_plan_id" "uuid",
    "is_read" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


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


CREATE OR REPLACE VIEW "public"."order_details_view" AS
SELECT
    NULL::"uuid" AS "order_id",
    NULL::"text" AS "order_number",
    NULL::"public"."order_status" AS "status",
    NULL::"public"."payment_method" AS "payment_method",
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
    "updated_at" timestamp with time zone DEFAULT "now"()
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
    "order_number" "text" NOT NULL
);

ALTER TABLE ONLY "public"."orders" REPLICA IDENTITY FULL;


ALTER TABLE "public"."orders" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."pickup_locations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "address" "text" NOT NULL,
    "is_deleted" boolean DEFAULT false,
    "agent_user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."pickup_locations" OWNER TO "postgres";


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


CREATE TABLE IF NOT EXISTS "public"."products" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "image_url" "text",
    "name_en" "text" NOT NULL,
    "name_fr" "text" NOT NULL,
    "price" numeric(10,2) NOT NULL,
    "points_earned" integer DEFAULT 0,
    "stock_quantity" integer DEFAULT 0,
    "is_deleted" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "category_id" "uuid",
    "brand_id" "uuid",
    "is_active" boolean DEFAULT true NOT NULL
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
    "pincode" "text",
    "landmark" "text",
    "gender" "public"."gender_type",
    "date_of_birth" "date",
    "nationality" "text",
    "state" "text",
    "city" "text",
    "address" "text",
    "referral_code" "text" DEFAULT ('GZ'::"text" || "upper"("substring"(("gen_random_uuid"())::"text", 1, 8)))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."referrals" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "referrer_id" "uuid",
    "referee_id" "uuid",
    "status" "public"."referral_status" DEFAULT 'pending'::"public"."referral_status",
    "bonus_points_awarded" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."referrals" OWNER TO "postgres";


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



ALTER TABLE ONLY "public"."membership_payments"
    ADD CONSTRAINT "membership_payments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_alternative_requests"
    ADD CONSTRAINT "order_alternative_requests_order_item_id_key" UNIQUE ("order_item_id");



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



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_referrer_id_referee_id_key" UNIQUE ("referrer_id", "referee_id");



CREATE INDEX "idx_orders_location" ON "public"."orders" USING "btree" ("pickup_location_id");



CREATE INDEX "idx_orders_user" ON "public"."orders" USING "btree" ("user_id");



CREATE INDEX "idx_points_user" ON "public"."point_transactions" USING "btree" ("user_id");



CREATE INDEX "idx_prepay_active" ON "public"."prepay_plans" USING "btree" ("status");



CREATE UNIQUE INDEX "one_active_prepay_plan_per_user" ON "public"."prepay_plans" USING "btree" ("user_id") WHERE ("status" = 'active'::"public"."prepay_status");



CREATE UNIQUE INDEX "unique_active_offer_per_product" ON "public"."product_offers" USING "btree" ("product_id") WHERE (("is_active" = true) AND ("is_deleted" = false));



CREATE OR REPLACE VIEW "public"."order_details_view" WITH ("security_invoker"='on') AS
 SELECT "o"."id" AS "order_id",
    "o"."order_number",
    "o"."status",
    "o"."payment_method",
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



CREATE OR REPLACE TRIGGER "trg_deduct_stock_on_confirm" AFTER UPDATE OF "status" ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."deduct_stock_on_confirm"();



CREATE OR REPLACE TRIGGER "trg_order_points" AFTER UPDATE OF "status" ON "public"."orders" FOR EACH ROW WHEN ((("new"."status" = 'completed'::"public"."order_status") AND ("old"."status" IS DISTINCT FROM "new"."status"))) EXECUTE FUNCTION "public"."order_points_trigger"();



CREATE OR REPLACE TRIGGER "trg_orders_notifications" AFTER UPDATE OF "status" ON "public"."orders" FOR EACH ROW WHEN (("new"."status" = ANY (ARRAY['confirmed_by_agent'::"public"."order_status", 'completed'::"public"."order_status"]))) EXECUTE FUNCTION "public"."orders_notification_trigger"();



CREATE OR REPLACE TRIGGER "trg_prepay_notifications" AFTER INSERT OR UPDATE ON "public"."prepay_plans" FOR EACH ROW EXECUTE FUNCTION "public"."prepay_notifications_trigger"();



CREATE OR REPLACE TRIGGER "trg_referral_bonus" AFTER UPDATE ON "public"."referrals" FOR EACH ROW EXECUTE FUNCTION "public"."referral_bonus_trigger"();



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id");



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."favorites"
    ADD CONSTRAINT "favorites_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."favorites"
    ADD CONSTRAINT "favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."membership_payments"
    ADD CONSTRAINT "membership_payments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_prepay_plan_id_fkey" FOREIGN KEY ("prepay_plan_id") REFERENCES "public"."prepay_plans"("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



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
    ADD CONSTRAINT "orders_pickup_location_id_fkey" FOREIGN KEY ("pickup_location_id") REFERENCES "public"."pickup_locations"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."pickup_locations"
    ADD CONSTRAINT "pickup_locations_agent_user_id_fkey1" FOREIGN KEY ("agent_user_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."point_transactions"
    ADD CONSTRAINT "point_transactions_related_order_id_fkey" FOREIGN KEY ("related_order_id") REFERENCES "public"."orders"("id");



ALTER TABLE ONLY "public"."point_transactions"
    ADD CONSTRAINT "point_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."prepay_payments"
    ADD CONSTRAINT "prepay_payments_prepay_plan_id_fkey" FOREIGN KEY ("prepay_plan_id") REFERENCES "public"."prepay_plans"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."prepay_plans"
    ADD CONSTRAINT "prepay_plans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."product_offers"
    ADD CONSTRAINT "product_offers_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_assigned_location_id_fkey" FOREIGN KEY ("assigned_location_id") REFERENCES "public"."pickup_locations"("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_referee_id_fkey" FOREIGN KEY ("referee_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."referrals"
    ADD CONSTRAINT "referrals_referrer_id_fkey" FOREIGN KEY ("referrer_id") REFERENCES "public"."profiles"("id");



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



CREATE POLICY "Admin can update all orders" ON "public"."orders" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admin can update all pickup locations" ON "public"."pickup_locations" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admin can update all products" ON "public"."products" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admin can update all referrals" ON "public"."referrals" FOR UPDATE USING ("public"."is_admin"());



CREATE POLICY "Admin can view all pickup locations" ON "public"."pickup_locations" FOR SELECT USING ("public"."is_admin"());



CREATE POLICY "Admins can add banners" ON "public"."banners" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admins can add brands" ON "public"."brands" FOR INSERT WITH CHECK ("public"."is_admin"());



CREATE POLICY "Admins can add product_offers" ON "public"."product_offers" FOR INSERT WITH CHECK ("public"."is_admin"());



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



CREATE POLICY "Agents create alternative requests" ON "public"."order_alternative_requests" FOR INSERT WITH CHECK ((("requested_by" = "auth"."uid"()) AND (EXISTS ( SELECT 1
   FROM ("public"."orders" "o"
     JOIN "public"."profiles" "p" ON (("p"."id" = "auth"."uid"())))
  WHERE (("o"."id" = "order_alternative_requests"."order_id") AND ("p"."role" = 'agent'::"public"."user_role") AND ("o"."pickup_location_id" = "p"."assigned_location_id"))))));



CREATE POLICY "Agents read own location orders" ON "public"."orders" FOR SELECT USING (("pickup_location_id" = ( SELECT "profiles"."assigned_location_id"
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'agent'::"public"."user_role")))));



CREATE POLICY "Agents update own location orders" ON "public"."orders" FOR UPDATE USING (("pickup_location_id" = ( SELECT "profiles"."assigned_location_id"
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'agent'::"public"."user_role")))));



CREATE POLICY "Agents view own pickup location" ON "public"."pickup_locations" FOR SELECT USING ((("id" = ( SELECT "profiles"."assigned_location_id"
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'agent'::"public"."user_role")))) AND ("is_deleted" = false)));



CREATE POLICY "Customers manage cart" ON "public"."cart_items" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Customers read own membership payments" ON "public"."membership_payments" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Customers read own order items" ON "public"."order_items" FOR SELECT USING (("order_id" IN ( SELECT "orders"."id"
   FROM "public"."orders"
  WHERE ("orders"."user_id" = "auth"."uid"()))));



CREATE POLICY "Customers read own orders" ON "public"."orders" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Customers read own prepay payments" ON "public"."prepay_payments" FOR SELECT USING (("prepay_plan_id" IN ( SELECT "prepay_plans"."id"
   FROM "public"."prepay_plans"
  WHERE ("prepay_plans"."user_id" = "auth"."uid"()))));



CREATE POLICY "Customers read own profile" ON "public"."profiles" FOR SELECT USING (("id" = "auth"."uid"()));



CREATE POLICY "Customers view own alternative requests" ON "public"."order_alternative_requests" FOR SELECT USING (("order_id" IN ( SELECT "orders"."id"
   FROM "public"."orders"
  WHERE ("orders"."user_id" = "auth"."uid"()))));



CREATE POLICY "Customers view own prepay plans" ON "public"."prepay_plans" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Members can create orders" ON "public"."orders" FOR INSERT WITH CHECK ((("user_id" = "auth"."uid"()) AND (EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."membership_status" = 'active'::"public"."membership_status"))))));



CREATE POLICY "Public read categories" ON "public"."categories" FOR SELECT USING (("is_deleted" = false));



CREATE POLICY "Public read pickup locations" ON "public"."pickup_locations" FOR SELECT USING (("is_deleted" = false));



CREATE POLICY "Public read products" ON "public"."products" FOR SELECT USING (("is_deleted" = false));



CREATE POLICY "Users can read own profile" ON "public"."profiles" FOR SELECT TO "authenticated" USING (("id" = "auth"."uid"()));



CREATE POLICY "Users manage own favorites" ON "public"."favorites" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "Users read own notifications" ON "public"."notifications" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users read own referrals" ON "public"."referrals" FOR SELECT USING ((("referrer_id" = "auth"."uid"()) OR ("referee_id" = "auth"."uid"())));



CREATE POLICY "Users update own notifications" ON "public"."notifications" FOR UPDATE USING (("user_id" = "auth"."uid"()));



ALTER TABLE "public"."banners" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."brands" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."cart_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."categories" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."favorites" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."membership_payments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."order_alternative_requests" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."order_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."orders" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."pickup_locations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."point_transactions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."prepay_bonus_schedule" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."prepay_payments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."prepay_plans" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."product_offers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."products" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."referrals" ENABLE ROW LEVEL SECURITY;




ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."orders";









GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";














































































































































































GRANT ALL ON FUNCTION "public"."accept_alternative_product"("p_request_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."accept_alternative_product"("p_request_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."accept_alternative_product"("p_request_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."activate_regular_membership"("p_user_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."activate_regular_membership"("p_user_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."activate_regular_membership"("p_user_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."add_alternative_product"("p_request_id" "uuid", "p_new_product_id" "uuid", "p_quantity" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."add_alternative_product"("p_request_id" "uuid", "p_new_product_id" "uuid", "p_quantity" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."add_alternative_product"("p_request_id" "uuid", "p_new_product_id" "uuid", "p_quantity" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."add_points"("p_user_id" "uuid", "p_amount" integer, "p_type" "public"."point_transaction_type", "p_order_id" "uuid", "p_description" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."add_points"("p_user_id" "uuid", "p_amount" integer, "p_type" "public"."point_transaction_type", "p_order_id" "uuid", "p_description" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."add_points"("p_user_id" "uuid", "p_amount" integer, "p_type" "public"."point_transaction_type", "p_order_id" "uuid", "p_description" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."can_login_as"("expected_role" "text", "user_email" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."can_login_as"("expected_role" "text", "user_email" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."can_login_as"("expected_role" "text", "user_email" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."can_login_as"("expected_role" "text", "user_email" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."create_notification"("p_user_id" "uuid", "p_event" "public"."notification_event", "p_message" "text", "p_order_id" "uuid", "p_prepay_plan_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."create_notification"("p_user_id" "uuid", "p_event" "public"."notification_event", "p_message" "text", "p_order_id" "uuid", "p_prepay_plan_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."create_notification"("p_user_id" "uuid", "p_event" "public"."notification_event", "p_message" "text", "p_order_id" "uuid", "p_prepay_plan_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."deduct_stock_on_confirm"() TO "anon";
GRANT ALL ON FUNCTION "public"."deduct_stock_on_confirm"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."deduct_stock_on_confirm"() TO "service_role";



GRANT ALL ON FUNCTION "public"."generate_order_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."generate_order_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."generate_order_number"() TO "service_role";



GRANT ALL ON FUNCTION "public"."get_admin_dashboard_insights"() TO "anon";
GRANT ALL ON FUNCTION "public"."get_admin_dashboard_insights"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_admin_dashboard_insights"() TO "service_role";



GRANT ALL ON FUNCTION "public"."get_user_points_summary"() TO "anon";
GRANT ALL ON FUNCTION "public"."get_user_points_summary"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_user_points_summary"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."get_user_role"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."get_user_role"() TO "anon";
GRANT ALL ON FUNCTION "public"."get_user_role"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_user_role"() TO "service_role";



GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



GRANT ALL ON FUNCTION "public"."is_admin"() TO "anon";
GRANT ALL ON FUNCTION "public"."is_admin"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."is_admin"() TO "service_role";



GRANT ALL ON FUNCTION "public"."order_points_trigger"() TO "anon";
GRANT ALL ON FUNCTION "public"."order_points_trigger"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."order_points_trigger"() TO "service_role";



GRANT ALL ON FUNCTION "public"."orders_notification_trigger"() TO "anon";
GRANT ALL ON FUNCTION "public"."orders_notification_trigger"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."orders_notification_trigger"() TO "service_role";



GRANT ALL ON FUNCTION "public"."pay_with_points"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."pay_with_points"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."pay_with_points"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."place_order"("p_pickup_location_id" "uuid", "p_payment_method" "public"."payment_method", "p_items" "jsonb") TO "anon";
GRANT ALL ON FUNCTION "public"."place_order"("p_pickup_location_id" "uuid", "p_payment_method" "public"."payment_method", "p_items" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."place_order"("p_pickup_location_id" "uuid", "p_payment_method" "public"."payment_method", "p_items" "jsonb") TO "service_role";



GRANT ALL ON FUNCTION "public"."prepay_notifications_trigger"() TO "anon";
GRANT ALL ON FUNCTION "public"."prepay_notifications_trigger"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."prepay_notifications_trigger"() TO "service_role";



GRANT ALL ON FUNCTION "public"."process_weekly_prepay_bonus"() TO "anon";
GRANT ALL ON FUNCTION "public"."process_weekly_prepay_bonus"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."process_weekly_prepay_bonus"() TO "service_role";



GRANT ALL ON FUNCTION "public"."promote_user_to_agent"("p_user_id" "uuid", "p_location_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."promote_user_to_agent"("p_user_id" "uuid", "p_location_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."promote_user_to_agent"("p_user_id" "uuid", "p_location_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."referral_bonus_trigger"() TO "anon";
GRANT ALL ON FUNCTION "public"."referral_bonus_trigger"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."referral_bonus_trigger"() TO "service_role";



GRANT ALL ON FUNCTION "public"."set_order_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_order_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_order_number"() TO "service_role";



GRANT ALL ON FUNCTION "public"."suggest_alternative_product"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggested_product_id" "uuid", "p_quantity" integer, "p_note" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."suggest_alternative_product"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggested_product_id" "uuid", "p_quantity" integer, "p_note" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."suggest_alternative_product"("p_order_id" "uuid", "p_order_item_id" "uuid", "p_suggested_product_id" "uuid", "p_quantity" integer, "p_note" "text") TO "service_role";
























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



GRANT ALL ON SEQUENCE "public"."membership_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."membership_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."membership_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."membership_payments" TO "anon";
GRANT ALL ON TABLE "public"."membership_payments" TO "authenticated";
GRANT ALL ON TABLE "public"."membership_payments" TO "service_role";



GRANT ALL ON TABLE "public"."notifications" TO "anon";
GRANT ALL ON TABLE "public"."notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."notifications" TO "service_role";



GRANT ALL ON TABLE "public"."order_alternative_requests" TO "anon";
GRANT ALL ON TABLE "public"."order_alternative_requests" TO "authenticated";
GRANT ALL ON TABLE "public"."order_alternative_requests" TO "service_role";



GRANT ALL ON TABLE "public"."order_details_view" TO "anon";
GRANT ALL ON TABLE "public"."order_details_view" TO "authenticated";
GRANT ALL ON TABLE "public"."order_details_view" TO "service_role";



GRANT ALL ON TABLE "public"."order_items" TO "anon";
GRANT ALL ON TABLE "public"."order_items" TO "authenticated";
GRANT ALL ON TABLE "public"."order_items" TO "service_role";



GRANT ALL ON TABLE "public"."orders" TO "anon";
GRANT ALL ON TABLE "public"."orders" TO "authenticated";
GRANT ALL ON TABLE "public"."orders" TO "service_role";



GRANT ALL ON TABLE "public"."pickup_locations" TO "anon";
GRANT ALL ON TABLE "public"."pickup_locations" TO "authenticated";
GRANT ALL ON TABLE "public"."pickup_locations" TO "service_role";



GRANT ALL ON TABLE "public"."point_transactions" TO "anon";
GRANT ALL ON TABLE "public"."point_transactions" TO "authenticated";
GRANT ALL ON TABLE "public"."point_transactions" TO "service_role";



GRANT ALL ON TABLE "public"."prepay_bonus_schedule" TO "anon";
GRANT ALL ON TABLE "public"."prepay_bonus_schedule" TO "authenticated";
GRANT ALL ON TABLE "public"."prepay_bonus_schedule" TO "service_role";



GRANT ALL ON TABLE "public"."prepay_payments" TO "anon";
GRANT ALL ON TABLE "public"."prepay_payments" TO "authenticated";
GRANT ALL ON TABLE "public"."prepay_payments" TO "service_role";



GRANT ALL ON TABLE "public"."prepay_plans" TO "anon";
GRANT ALL ON TABLE "public"."prepay_plans" TO "authenticated";
GRANT ALL ON TABLE "public"."prepay_plans" TO "service_role";



GRANT ALL ON TABLE "public"."product_offers" TO "anon";
GRANT ALL ON TABLE "public"."product_offers" TO "authenticated";
GRANT ALL ON TABLE "public"."product_offers" TO "service_role";



GRANT ALL ON TABLE "public"."products" TO "anon";
GRANT ALL ON TABLE "public"."products" TO "authenticated";
GRANT ALL ON TABLE "public"."products" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."referrals" TO "anon";
GRANT ALL ON TABLE "public"."referrals" TO "authenticated";
GRANT ALL ON TABLE "public"."referrals" TO "service_role";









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































