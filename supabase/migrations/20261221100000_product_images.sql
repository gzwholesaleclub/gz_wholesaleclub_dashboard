-- Multiple images per product.
-- products.image_url stays as the cover image; up to 4 extra images live in product_images.
CREATE TABLE IF NOT EXISTS "public"."product_images" (
    "id" "uuid" PRIMARY KEY DEFAULT "gen_random_uuid"(),
    "product_id" "uuid" NOT NULL REFERENCES "public"."products"("id") ON DELETE CASCADE,
    "image_url" "text" NOT NULL,
    "sort_order" integer NOT NULL,
    "created_at" timestamp with time zone NOT NULL DEFAULT "now"(),
    UNIQUE ("product_id", "sort_order")
);

ALTER TABLE "public"."product_images" ENABLE ROW LEVEL SECURITY;

-- Writes happen only through upsert_product_with_inventory
REVOKE ALL ON TABLE "public"."product_images" FROM "anon", "authenticated";
GRANT SELECT ON TABLE "public"."product_images" TO "anon", "authenticated";
GRANT ALL ON TABLE "public"."product_images" TO "service_role";

DROP POLICY IF EXISTS "Anyone can view product images" ON "public"."product_images";
CREATE POLICY "Anyone can view product images" ON "public"."product_images"
    FOR SELECT USING (true);

-- Lets the dashboard remove product files that are no longer used
DROP POLICY IF EXISTS "Admins can delete product image files" ON "storage"."objects";
CREATE POLICY "Admins can delete product image files" ON "storage"."objects"
    FOR DELETE USING (
        "bucket_id" = 'images'
        AND ("storage"."foldername"("name"))[1] = 'product'
        AND "public"."is_admin"()
    );

-- The signature changes, so the old function has to be dropped
DROP FUNCTION IF EXISTS "public"."upsert_product_with_inventory"("uuid", "text", "text", "uuid", "uuid", "text", "text", "uuid", boolean, "jsonb");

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
    "p_inventory" "jsonb" DEFAULT '[]'::"jsonb",
    "p_gallery_urls" "text"[] DEFAULT NULL::"text"[]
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

    IF cardinality(p_gallery_urls) > 4 THEN
        RAISE EXCEPTION 'A product can have at most 5 images';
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

    -- 3. Sync additional images (NULL = leave unchanged, '{}' = remove all)
    IF p_gallery_urls IS NOT NULL THEN
        DELETE FROM product_images WHERE product_id = v_product_id;

        INSERT INTO product_images (product_id, image_url, sort_order)
        SELECT v_product_id, g.url, g.position
        FROM unnest(p_gallery_urls) WITH ORDINALITY AS g(url, position);
    END IF;

    RETURN v_product_id;
END;
$$;

REVOKE ALL ON FUNCTION "public"."upsert_product_with_inventory"("uuid", "text", "text", "uuid", "uuid", "text", "text", "uuid", boolean, "jsonb", "text"[]) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."upsert_product_with_inventory"("uuid", "text", "text", "uuid", "uuid", "text", "text", "uuid", boolean, "jsonb", "text"[]) TO "authenticated";
GRANT ALL ON FUNCTION "public"."upsert_product_with_inventory"("uuid", "text", "text", "uuid", "uuid", "text", "text", "uuid", boolean, "jsonb", "text"[]) TO "service_role";
