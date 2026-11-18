-- Delivery support, part 2: zones, order fields, RPCs

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;


/* ---------- pickup_locations: fulfilment options ---------- */
ALTER TABLE "public"."pickup_locations"
  ADD COLUMN IF NOT EXISTS "pickup_enabled" boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "delivery_enabled" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "center_lat" double precision,
  ADD COLUMN IF NOT EXISTS "center_lng" double precision;

ALTER TABLE "public"."pickup_locations"
  ADD CONSTRAINT "pickup_locations_fulfilment_chk"
  CHECK ("pickup_enabled" OR "delivery_enabled");

/* ---------- delivery_zones ---------- */
CREATE TABLE IF NOT EXISTS "public"."delivery_zones" (
  "id" uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  "pickup_location_id" uuid NOT NULL REFERENCES "public"."pickup_locations"("id"),
  "name" text NOT NULL,
  "name_fr" text,
  "area" extensions.geography(Polygon, 4326) NOT NULL,
  "delivery_fee" numeric(10,2) NOT NULL DEFAULT 0 CHECK ("delivery_fee" >= 0),
  "min_order_amount" numeric(10,2) NOT NULL DEFAULT 0 CHECK ("min_order_amount" >= 0),
  "free_delivery_above" numeric(10,2) CHECK ("free_delivery_above" IS NULL OR "free_delivery_above" >= 0),
  "est_minutes_min" integer CHECK ("est_minutes_min" IS NULL OR "est_minutes_min" >= 0),
  "est_minutes_max" integer CHECK ("est_minutes_max" IS NULL OR "est_minutes_max" >= 0),
  "is_active" boolean NOT NULL DEFAULT true,
  "is_deleted" boolean NOT NULL DEFAULT false,
  "created_at" timestamptz DEFAULT now()
);
ALTER TABLE "public"."delivery_zones" OWNER TO "postgres";
CREATE INDEX IF NOT EXISTS "delivery_zones_area_gix" ON "public"."delivery_zones" USING gist ("area");
CREATE INDEX IF NOT EXISTS "delivery_zones_location_idx" ON "public"."delivery_zones" ("pickup_location_id");

-- Reject overlapping active zones of the same location
CREATE OR REPLACE FUNCTION "public"."delivery_zones_no_overlap"() RETURNS trigger
  LANGUAGE plpgsql SET "search_path" TO 'public', 'extensions' AS $$
BEGIN
  IF NEW.is_active AND NOT NEW.is_deleted AND EXISTS (
    SELECT 1 FROM public.delivery_zones z
    WHERE z.pickup_location_id = NEW.pickup_location_id
      AND z.id <> NEW.id
      AND z.is_active AND NOT z.is_deleted
      AND ST_Area(ST_Intersection(z.area::geometry, NEW.area::geometry)::geography) > 1
  ) THEN
    RAISE EXCEPTION 'Delivery zone overlaps another active zone of this location'
      USING HINT = 'Delivery zones of the same location must not overlap.';
  END IF;
  RETURN NEW;
END;$$;

CREATE TRIGGER "trg_delivery_zones_no_overlap"
  BEFORE INSERT OR UPDATE ON "public"."delivery_zones"
  FOR EACH ROW EXECUTE FUNCTION "public"."delivery_zones_no_overlap"();

ALTER TABLE "public"."delivery_zones" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage delivery zones" ON "public"."delivery_zones"
  USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Agents view own delivery zones" ON "public"."delivery_zones" FOR SELECT
  USING (("pickup_location_id" = (SELECT "assigned_location_id" FROM "public"."profiles"
          WHERE "id" = auth.uid() AND "role" = 'agent'::"public"."user_role")) AND NOT "is_deleted");
CREATE POLICY "Customers view active delivery zones" ON "public"."delivery_zones" FOR SELECT
  USING ((EXISTS (SELECT 1 FROM "public"."profiles" WHERE "id" = auth.uid() AND "role" = 'customer'::"public"."user_role"))
         AND NOT "is_deleted" AND "is_active");

/* ---------- orders: fulfilment fields ---------- */
DO $$ BEGIN
  CREATE TYPE "public"."fulfillment_type" AS ENUM ('pickup', 'delivery');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE "public"."orders"
  ADD COLUMN IF NOT EXISTS "fulfillment_type" "public"."fulfillment_type" NOT NULL DEFAULT 'pickup',
  ADD COLUMN IF NOT EXISTS "delivery_zone_id" uuid REFERENCES "public"."delivery_zones"("id"),
  ADD COLUMN IF NOT EXISTS "delivery_fee" numeric(10,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "delivery_address" text,
  ADD COLUMN IF NOT EXISTS "delivery_lat" double precision,
  ADD COLUMN IF NOT EXISTS "delivery_lng" double precision,
  ADD COLUMN IF NOT EXISTS "delivery_notes" text;

-- Extend the dashboard order view (new columns appended at the end)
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
                  ORDER BY "oi"."created_at") "item_data") AS "items",
    "o"."fulfillment_type",
    "o"."delivery_fee",
    "o"."delivery_address",
    "o"."delivery_lat",
    "o"."delivery_lng",
    "o"."delivery_notes",
    "dz"."name" AS "delivery_zone_name"
   FROM ((("public"."orders" "o"
     JOIN "public"."profiles" "p" ON (("p"."id" = "o"."user_id")))
     JOIN "public"."pickup_locations" "pl" ON (("pl"."id" = "o"."pickup_location_id")))
     LEFT JOIN "public"."delivery_zones" "dz" ON (("dz"."id" = "o"."delivery_zone_id")));

/* ---------- admin RPCs ---------- */
CREATE OR REPLACE FUNCTION "public"."get_delivery_zones"("p_location_id" uuid) RETURNS jsonb
  LANGUAGE plpgsql SECURITY DEFINER SET "search_path" TO 'public', 'extensions' AS $$
BEGIN
  IF NOT (public.is_admin() OR EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'agent' AND assigned_location_id = p_location_id
  )) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', z.id, 'pickup_location_id', z.pickup_location_id,
      'name', z.name, 'name_fr', z.name_fr,
      'delivery_fee', z.delivery_fee, 'min_order_amount', z.min_order_amount,
      'free_delivery_above', z.free_delivery_above,
      'est_minutes_min', z.est_minutes_min, 'est_minutes_max', z.est_minutes_max,
      'is_active', z.is_active,
      'geojson', ST_AsGeoJSON(z.area::geometry)::jsonb
    ) ORDER BY z.created_at)
    FROM public.delivery_zones z
    WHERE z.pickup_location_id = p_location_id AND NOT z.is_deleted
  ), '[]'::jsonb);
END;$$;

CREATE OR REPLACE FUNCTION "public"."upsert_delivery_zone"(
  "p_id" uuid, "p_location_id" uuid, "p_name" text, "p_name_fr" text, "p_geojson" jsonb,
  "p_delivery_fee" numeric, "p_min_order_amount" numeric, "p_free_delivery_above" numeric,
  "p_est_minutes_min" integer, "p_est_minutes_max" integer, "p_is_active" boolean DEFAULT true
) RETURNS uuid
  LANGUAGE plpgsql SECURITY DEFINER SET "search_path" TO 'public', 'extensions' AS $$
DECLARE
  v_geom geometry;
  v_id uuid;
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  v_geom := ST_SetSRID(ST_GeomFromGeoJSON(p_geojson::text), 4326);
  IF GeometryType(v_geom) <> 'POLYGON' THEN
    RAISE EXCEPTION 'Zone must be a single polygon';
  END IF;
  IF NOT ST_IsValid(v_geom) THEN
    RAISE EXCEPTION 'Zone polygon is invalid (self-intersecting?)';
  END IF;

  IF p_id IS NULL THEN
    INSERT INTO public.delivery_zones (pickup_location_id, name, name_fr, area, delivery_fee,
      min_order_amount, free_delivery_above, est_minutes_min, est_minutes_max, is_active)
    VALUES (p_location_id, p_name, p_name_fr, v_geom::geography, COALESCE(p_delivery_fee,0),
      COALESCE(p_min_order_amount,0), p_free_delivery_above, p_est_minutes_min, p_est_minutes_max, p_is_active)
    RETURNING id INTO v_id;
  ELSE
    UPDATE public.delivery_zones SET
      name = p_name, name_fr = p_name_fr, area = v_geom::geography,
      delivery_fee = COALESCE(p_delivery_fee,0), min_order_amount = COALESCE(p_min_order_amount,0),
      free_delivery_above = p_free_delivery_above,
      est_minutes_min = p_est_minutes_min, est_minutes_max = p_est_minutes_max, is_active = p_is_active
    WHERE id = p_id AND pickup_location_id = p_location_id AND NOT is_deleted
    RETURNING id INTO v_id;
    IF v_id IS NULL THEN RAISE EXCEPTION 'Delivery zone not found'; END IF;
  END IF;
  RETURN v_id;
END;$$;

CREATE OR REPLACE FUNCTION "public"."delete_delivery_zone"("p_id" uuid) RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET "search_path" TO 'public' AS $$
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  UPDATE public.delivery_zones SET is_deleted = true WHERE id = p_id;
END;$$;

/* ---------- customer RPC: which locations deliver to this pin ---------- */
CREATE OR REPLACE FUNCTION "public"."get_delivery_options"("p_lat" double precision, "p_lng" double precision) RETURNS jsonb
  LANGUAGE plpgsql SECURITY DEFINER SET "search_path" TO 'public', 'extensions' AS $$
DECLARE
  v_pt geography := ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'zone_id', z.id, 'zone_name', z.name, 'zone_name_fr', z.name_fr,
      'location_id', pl.id, 'location_name', pl.name, 'location_name_fr', pl.name_fr,
      'delivery_fee', z.delivery_fee, 'min_order_amount', z.min_order_amount,
      'free_delivery_above', z.free_delivery_above,
      'est_minutes_min', z.est_minutes_min, 'est_minutes_max', z.est_minutes_max,
      'allowed_payment_methods', pl.allowed_payment_methods
    ))
    FROM public.delivery_zones z
    JOIN public.pickup_locations pl ON pl.id = z.pickup_location_id
    WHERE z.is_active AND NOT z.is_deleted
      AND pl.is_active AND NOT pl.is_deleted AND pl.delivery_enabled
      AND ST_Covers(z.area, v_pt)
  ), '[]'::jsonb);
END;$$;

/* ---------- totals include delivery fee ---------- */
CREATE OR REPLACE FUNCTION "public"."recalculate_order_total"("p_order_id" uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER SET "search_path" TO 'public' AS $$
DECLARE
  v_subtotal numeric(10,2);
  v_total_tax numeric(10,2);
  v_delivery_fee numeric(10,2);
  v_total_amount numeric(10,2);
BEGIN
  SELECT
    COALESCE(SUM(oi.price_at_purchase * oi.quantity), 0),
    COALESCE(SUM(oi.tax_amount), 0)
  INTO v_subtotal, v_total_tax
  FROM order_items oi
  WHERE oi.order_id = p_order_id AND oi.removed_by_agent = false;

  SELECT COALESCE(o.delivery_fee, 0) INTO v_delivery_fee FROM orders o WHERE o.id = p_order_id;

  v_total_amount := v_subtotal + v_total_tax + v_delivery_fee;

  UPDATE orders
  SET subtotal_amount = v_subtotal, tax_amount = v_total_tax,
      total_amount = v_total_amount, updated_at = now()
  WHERE id = p_order_id;
END;$$;

/* ---------- place_order with fulfilment options ---------- */
DROP FUNCTION IF EXISTS "public"."place_order"();

CREATE OR REPLACE FUNCTION "public"."place_order"(
  "p_fulfillment_type" "public"."fulfillment_type" DEFAULT 'pickup',
  "p_lat" double precision DEFAULT NULL,
  "p_lng" double precision DEFAULT NULL,
  "p_address" text DEFAULT NULL,
  "p_notes" text DEFAULT NULL
) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER SET "search_path" TO 'public', 'extensions' AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_location_id uuid;
  v_subtotal numeric(10,2);
  v_total_tax numeric(10,2);
  v_order_id uuid;
  v_order_number text;
  v_insufficient_item RECORD;
  v_zone RECORD;
  v_delivery_fee numeric(10,2) := 0;
  v_zone_id uuid := NULL;
  r RECORD;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING HINT = 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  IF NOT EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = v_user_id AND p.membership_status = 'active'
  ) THEN
    RAISE EXCEPTION 'You must have an active membership .' USING HINT = 'You must have an active membership .';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM cart_items WHERE user_id = v_user_id) THEN
    RAISE EXCEPTION 'Cart is empty' USING HINT = 'Cart is empty';
  END IF;

  /* ---- Resolve fulfilling location ---- */
  IF p_fulfillment_type = 'pickup' THEN
    SELECT p.default_pickup_location_id INTO v_location_id
    FROM profiles p
    JOIN pickup_locations pl ON pl.id = p.default_pickup_location_id
    WHERE p.id = v_user_id;

    IF v_location_id IS NULL THEN
      RAISE EXCEPTION 'Please select a pickup location in your profile before placing an order.'
        USING HINT = 'Please select a pickup location in your profile before placing an order.';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pickup_locations WHERE id = v_location_id AND pickup_enabled) THEN
      RAISE EXCEPTION 'ERR_PICKUP_UNAVAILABLE' USING HINT = 'Pickup is not available at this location.';
    END IF;
  ELSE
    IF p_lat IS NULL OR p_lng IS NULL OR p_address IS NULL OR btrim(p_address) = '' THEN
      RAISE EXCEPTION 'ERR_DELIVERY_ADDRESS_REQUIRED' USING HINT = 'A delivery address and map pin are required.';
    END IF;

    SELECT z.* INTO v_zone
    FROM delivery_zones z
    JOIN pickup_locations pl ON pl.id = z.pickup_location_id
    WHERE z.is_active AND NOT z.is_deleted
      AND pl.is_active AND NOT pl.is_deleted AND pl.delivery_enabled
      AND ST_Covers(z.area, ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography)
    ORDER BY z.delivery_fee
    LIMIT 1;

    IF v_zone.id IS NULL THEN
      RAISE EXCEPTION 'ERR_OUTSIDE_DELIVERY_AREA' USING HINT = 'This address is outside our delivery areas.';
    END IF;

    v_location_id := v_zone.pickup_location_id;
    v_zone_id := v_zone.id;
  END IF;

  /* ---- Stock validation ---- */
  SELECT p.name_en, ci.quantity AS requested, COALESCE(pi.stock_quantity, 0) AS available, pi.stock_mode
  INTO v_insufficient_item
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  LEFT JOIN product_inventory pi ON pi.product_id = p.id AND pi.pickup_location_id = v_location_id
  WHERE ci.user_id = v_user_id
    AND (
      pi.stock_mode = 'out_stock'
      OR (pi.stock_mode = 'tracked' AND (pi.stock_quantity IS NULL OR pi.stock_quantity < ci.quantity))
      OR pi.stock_mode IS NULL
    )
  LIMIT 1;

  IF v_insufficient_item.name_en IS NOT NULL THEN
    RAISE EXCEPTION 'ERR_STOCK_INSUFFICIENT'
      USING HINT = CASE
        WHEN v_insufficient_item.stock_mode = 'out_stock'
          THEN v_insufficient_item.name_en || ' is currently out of stock at this location.'
        WHEN v_insufficient_item.stock_mode IS NULL
          THEN v_insufficient_item.name_en || ' is not available at this location.'
        ELSE 'Only ' || v_insufficient_item.available || ' units available for ' || v_insufficient_item.name_en
      END;
  END IF;

  /* ---- Totals (for delivery minimum / free-delivery checks) ---- */
  SELECT
    COALESCE(SUM(get_product_offer_price(p.id, v_location_id) * ci.quantity), 0),
    COALESCE(SUM(ROUND((get_product_offer_price(p.id, v_location_id) * ci.quantity) * (COALESCE(t.percentage, 0) / 100), 2)), 0)
  INTO v_subtotal, v_total_tax
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  LEFT JOIN taxes t ON t.id = p.tax_id
  WHERE ci.user_id = v_user_id AND p.is_active = true AND p.is_deleted = false;

  IF p_fulfillment_type = 'delivery' THEN
    IF v_subtotal < v_zone.min_order_amount THEN
      RAISE EXCEPTION 'ERR_BELOW_MIN_ORDER'
        USING HINT = 'Minimum order for this delivery zone is ' || v_zone.min_order_amount;
    END IF;
    v_delivery_fee := CASE
      WHEN v_zone.free_delivery_above IS NOT NULL AND v_subtotal >= v_zone.free_delivery_above THEN 0
      ELSE v_zone.delivery_fee
    END;
  END IF;

  /* ---- Create order ---- */
  INSERT INTO orders (
    user_id, pickup_location_id, status, fulfillment_type, delivery_zone_id,
    delivery_fee, delivery_address, delivery_lat, delivery_lng, delivery_notes
  )
  VALUES (
    v_user_id, v_location_id, 'pending', p_fulfillment_type, v_zone_id,
    v_delivery_fee, CASE WHEN p_fulfillment_type = 'delivery' THEN p_address END,
    CASE WHEN p_fulfillment_type = 'delivery' THEN p_lat END,
    CASE WHEN p_fulfillment_type = 'delivery' THEN p_lng END,
    CASE WHEN p_fulfillment_type = 'delivery' THEN p_notes END
  )
  RETURNING id, order_number INTO v_order_id, v_order_number;

  FOR r IN
    SELECT
      ci.product_id, ci.quantity,
      get_product_offer_price(p.id, v_location_id) AS final_price,
      COALESCE(pi.points_earned, 0) AS location_points,
      COALESCE(t.percentage, 0) AS tax_rate
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    INNER JOIN product_inventory pi ON pi.product_id = p.id AND pi.pickup_location_id = v_location_id
    LEFT JOIN taxes t ON t.id = p.tax_id
    WHERE ci.user_id = v_user_id AND p.is_active = true AND p.is_deleted = false
  LOOP
    INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase, points_earned_at_purchase, tax_amount)
    VALUES (v_order_id, r.product_id, r.quantity, r.final_price, r.location_points,
            ROUND((r.final_price * r.quantity) * (r.tax_rate / 100), 2));
  END LOOP;

  PERFORM recalculate_order_total(v_order_id);

  DELETE FROM cart_items WHERE user_id = v_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Order placed successfully',
    'order_id', v_order_id,
    'order_number', v_order_number,
    'fulfillment_type', p_fulfillment_type,
    'delivery_fee', v_delivery_fee
  );
END;$$;

/* ---------- agent: mark out for delivery ---------- */
CREATE OR REPLACE FUNCTION "public"."agent_mark_out_for_delivery"("p_order_id" uuid) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER SET "search_path" TO 'public' AS $$
DECLARE
  v_agent_id uuid := auth.uid();
  v_agent_location_id uuid;
  v_customer_id uuid;
  v_order_number text;
  v_status public.order_status;
  v_fulfillment public.fulfillment_type;
  v_payment_method public.payment_method;
  v_payment_status public.payment_status;
BEGIN
  IF v_agent_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  PERFORM assert_not_blocked();

  SELECT assigned_location_id INTO v_agent_location_id
  FROM public.profiles WHERE id = v_agent_id AND role = 'agent';
  IF v_agent_location_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: This operation is restricted to assigned branch agents.';
  END IF;

  SELECT user_id, order_number, status, fulfillment_type, payment_method, payment_status
  INTO v_customer_id, v_order_number, v_status, v_fulfillment, v_payment_method, v_payment_status
  FROM public.orders
  WHERE id = p_order_id AND pickup_location_id = v_agent_location_id
  FOR UPDATE;

  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'Order not found or belongs to another location';
  END IF;
  IF v_fulfillment <> 'delivery' THEN
    RAISE EXCEPTION 'Order % is not a delivery order', v_order_number;
  END IF;
  IF v_status NOT IN ('confirmed_by_agent'::public.order_status, 'out_for_delivery'::public.order_status) THEN
    RAISE EXCEPTION 'Invalid State: Order % is % and cannot be sent out for delivery.', v_order_number, v_status::text;
  END IF;

  IF v_payment_method IN ('points'::public.payment_method, 'card'::public.payment_method) THEN
    IF v_payment_status IS DISTINCT FROM 'success'::public.payment_status THEN
      RAISE EXCEPTION 'Payment Protection: payment must be successful before dispatch (current: %).', COALESCE(v_payment_status::text, 'NULL');
    END IF;
  ELSIF v_payment_method IS NULL THEN
    RAISE EXCEPTION 'Payment Protection: Payment method is not set.';
  END IF;

  IF v_status = 'confirmed_by_agent' THEN
    UPDATE public.orders SET status = 'out_for_delivery', updated_at = now() WHERE id = p_order_id;
  END IF;

  PERFORM public.create_notification(
    v_customer_id,
    'order_out_for_delivery'::public.notification_event,
    'Your order #' || v_order_number || ' is out for delivery.',
    p_order_id,
    NULL
  );

  RETURN jsonb_build_object('success', true, 'order_id', p_order_id, 'order_number', v_order_number);
END;$$;

/* ---------- grants ---------- */
GRANT ALL ON TABLE "public"."delivery_zones" TO "anon", "authenticated", "service_role";
GRANT ALL ON FUNCTION "public"."get_delivery_zones"(uuid) TO "authenticated", "service_role";
GRANT ALL ON FUNCTION "public"."upsert_delivery_zone"(uuid, uuid, text, text, jsonb, numeric, numeric, numeric, integer, integer, boolean) TO "authenticated", "service_role";
GRANT ALL ON FUNCTION "public"."delete_delivery_zone"(uuid) TO "authenticated", "service_role";
GRANT ALL ON FUNCTION "public"."get_delivery_options"(double precision, double precision) TO "authenticated", "service_role";
GRANT ALL ON FUNCTION "public"."place_order"("public"."fulfillment_type", double precision, double precision, text, text) TO "anon", "authenticated", "service_role";
GRANT ALL ON FUNCTION "public"."agent_mark_out_for_delivery"(uuid) TO "authenticated", "service_role";

/* ---------- agent_update_order_status: allow completing from out_for_delivery ---------- */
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

    IF v_current_status NOT IN ('confirmed_by_agent'::public.order_status, 'ready_to_pickup'::public.order_status, 'out_for_delivery'::public.order_status) THEN
      RAISE EXCEPTION 'Order must be confirmed, ready to pickup or out for delivery before completion'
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


