-- Drop the old function first to avoid signature conflicts if necessary
-- Though since we are changing the parameters (removing p_points_earned), we should drop the old one.
DROP FUNCTION IF EXISTS "public"."upsert_product_with_inventory"("p_id" "uuid", "p_name_en" "text", "p_name_fr" "text", "p_brand_id" "uuid", "p_category_id" "uuid", "p_quantity_label" "text", "p_points_earned" integer, "p_image_url" "text", "p_tax_id" "uuid", "p_is_active" boolean, "p_inventory" "jsonb");

CREATE OR REPLACE FUNCTION "public"."upsert_product_with_inventory"(
    "p_id" "uuid" DEFAULT NULL::"uuid", 
    "p_name_en" "text" DEFAULT NULL::"text", 
    "p_name_fr" "text" DEFAULT NULL::"text", 
    "p_brand_id" "uuid" DEFAULT NULL::"uuid", 
    "p_category_id" "uuid" DEFAULT NULL::"uuid", 
    "p_quantity_label" "text" DEFAULT NULL::"text", 
    "p_image_url" "text" DEFAULT NULL::"text", 
    "p_tax_id" "uuid" DEFAULT NULL::"uuid", 
    "p_is_active" boolean DEFAULT true, 
    "p_inventory" "jsonb" DEFAULT '[]'::"jsonb"
) RETURNS "uuid"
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

-- Update get_home_data to use points_earned from product_inventory
CREATE OR REPLACE FUNCTION "public"."get_home_data"("p_category_id" "uuid" DEFAULT NULL::"uuid", "p_search" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  v_kitchen_category_id uuid;
  v_is_registered boolean;
  result jsonb;
BEGIN
  PERFORM assert_not_blocked();

  SELECT default_pickup_location_id, is_registered 
  INTO v_default_location_id, v_is_registered
  FROM profiles 
  WHERE id = v_user_id;

  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'No default location set for user';
  END IF;

  SELECT jsonb_build_object(
    'is_registered', COALESCE(v_is_registered, false),
    'unread_notifications_count', (
      SELECT count(*) 
      FROM notifications 
      WHERE (user_id = v_user_id OR user_id IS NULL)
        AND is_read = false 
        AND is_deleted = false
        AND created_at::date = CURRENT_DATE
    ),
    'banners', (
      SELECT COALESCE(jsonb_agg(
        jsonb_build_object('id', id,'title_fr', title_fr, 'title', title, 'image', image)
      ), '[]'::jsonb)
      FROM banners WHERE is_active = true AND is_deleted = false
    ),
    'categories', (
      SELECT COALESCE(jsonb_agg(
        jsonb_build_object('id', id, 'name_en', name_en, 'name_fr', name_fr)
      ), '[]'::jsonb)
      FROM categories WHERE is_active = true AND is_deleted = false
    ),
    'pickup_locations', (
      SELECT COALESCE(jsonb_agg(
        jsonb_build_object(
          'id', id, 
          'name', name, 
          'name_fr', name_fr,
          'address', address,
          'address_fr', address_fr,
          'is_default', (id = v_default_location_id)
        )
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
          pi.points_earned, -- 👈 Updated: Pull from inventory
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
          get_product_offer_price(p.id,v_default_location_id) AS offer_price
        FROM products p
        INNER JOIN product_inventory pi 
          ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id 
        LEFT JOIN product_offers po
          ON po.product_id = p.id AND po.is_active = true AND po.is_deleted = false
          AND po.start_date <= now() AND (po.end_date IS NULL OR po.end_date >= now())
        WHERE p.is_active = true AND p.is_deleted = false
          AND (p_category_id IS NULL OR p.category_id = p_category_id)
          AND (p_search IS NULL OR p.name_en ILIKE '%' || p_search || '%')
      ORDER BY p.created_at DESC
      LIMIT 8
      ) x
    )
  ) INTO result;

  RETURN result;
END;$$;

-- Update get_checkout_details to use points_earned from product_inventory
CREATE OR REPLACE FUNCTION "public"."get_checkout_details"() RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  v_subtotal numeric(10,2) := 0;
  v_total_tax numeric(10,2) := 0;
  result jsonb;
BEGIN
  SELECT default_pickup_location_id INTO v_default_location_id
  FROM profiles WHERE id = v_user_id;

  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'No default location set';
  END IF;

  -- Logic for subtotal and tax
  SELECT 
    COALESCE(SUM(get_product_offer_price(p.id, v_default_location_id) * ci.quantity), 0),
    COALESCE(SUM(ROUND((get_product_offer_price(p.id, v_default_location_id) * ci.quantity) * (COALESCE(t.percentage, 0) / 100), 2)), 0)
  INTO v_subtotal, v_total_tax
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  LEFT JOIN taxes t ON t.id = p.tax_id
  WHERE ci.user_id = v_user_id AND p.is_active = true AND p.is_deleted = false;

  SELECT jsonb_build_object(
    'location', (SELECT jsonb_build_object('id', id, 'name', name) FROM pickup_locations WHERE id = v_default_location_id),
    'order_items', (
      SELECT COALESCE(jsonb_agg(x), '[]'::jsonb)
      FROM (
        SELECT
          p.id AS product_id,
          p.name_en AS product_name,
          ci.quantity AS qty,
          get_product_offer_price(p.id, v_default_location_id) AS offer_price,
          pi.points_earned * ci.quantity AS total_points -- 👈 Updated
        FROM cart_items ci
        JOIN products p ON p.id = ci.product_id
        JOIN product_inventory pi ON pi.product_id = p.id AND pi.pickup_location_id = v_default_location_id
        WHERE ci.user_id = v_user_id AND p.is_active = true AND p.is_deleted = false
      ) x
    ),
    'sub_total', v_subtotal,
    'total_tax', v_total_tax,
    'total_points', (
      SELECT COALESCE(SUM(pi.points_earned * ci.quantity), 0) -- 👈 Updated
      FROM cart_items ci
      JOIN product_inventory pi ON pi.product_id = ci.product_id AND pi.pickup_location_id = v_default_location_id
      JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = v_user_id AND p.is_active = true AND p.is_deleted = false
    )
  ) INTO result;

  RETURN result;
END;$$;

-- Update get_agent_available_products to use points_earned from product_inventory
CREATE OR REPLACE FUNCTION "public"."get_agent_available_products"("p_search" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_agent_id uuid := auth.uid();
  v_location_id uuid;
  result jsonb;
BEGIN
  SELECT assigned_location_id INTO v_location_id
  FROM profiles
  WHERE id = v_agent_id AND role = 'agent';

  IF v_location_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: User is not an agent or has no assigned location.';
  END IF;

  SELECT COALESCE(jsonb_agg(x), '[]'::jsonb) INTO result
  FROM (
    SELECT 
      p.id,
      p.name_en,
      p.name_fr,
      b.name_en AS brand_name,
      p.image_url,
      pi.points_earned, -- 👈 Updated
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
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN product_offers po
      ON po.product_id = p.id AND po.is_active = true AND po.is_deleted = false
      AND po.start_date <= now() AND (po.end_date IS NULL OR po.end_date >= now())
    WHERE pi.pickup_location_id = v_location_id
      AND p.is_active = true
      AND p.is_deleted = false
      AND (p_search IS NULL
       OR p.name_en ILIKE '%' || p_search || '%' 
       OR p.name_fr ILIKE '%' || p_search || '%' 
       OR b.name_en ILIKE '%' || p_search || '%')
    ORDER BY p.name_en ASC
  ) x;

  RETURN result;
END;$$;

-- Update get_product_details to use points_earned from product_inventory
CREATE OR REPLACE FUNCTION "public"."get_product_details"("p_product_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$DECLARE
  v_user_id uuid := auth.uid();
  v_default_location_id uuid;
  result jsonb;
BEGIN
  SELECT default_pickup_location_id INTO v_default_location_id
  FROM public.profiles 
  WHERE id = v_user_id;

  IF v_default_location_id IS NULL THEN
    RAISE EXCEPTION 'LOCATION_NOT_SET';
  END IF;

  SELECT 
    jsonb_build_object(
      'id', p.id,
      'name_en', p.name_en,
      'name_fr', p.name_fr,
      'quantity_label', p.quantity_label,
      'points_earned', pi.points_earned, -- 👈 Updated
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

  RETURN result;
END;$$;

