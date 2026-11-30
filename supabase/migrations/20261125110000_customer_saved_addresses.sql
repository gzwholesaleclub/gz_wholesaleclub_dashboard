-- Delivery support, part 4: customers' saved delivery addresses.
--
-- ADDITIVE ONLY. Creates one new table and three new functions. It does not
-- alter, replace, drop or delete any existing object, and it does not write or
-- remove any existing data. Safe to apply to production.
--
-- Addresses are never hard-deleted by the app: delete_my_address only sets
-- is_deleted. Orders copy the address text and coordinates into the orders
-- table when they are placed (see place_order), so editing or deleting a saved
-- address never changes a past order.


/* ---------- table ---------- */
CREATE TABLE IF NOT EXISTS "public"."customer_addresses" (
  "id"          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  "user_id"     uuid NOT NULL REFERENCES "public"."profiles"("id"),
  "label"       text,
  "address"     text NOT NULL,
  "lat"         double precision NOT NULL,
  "lng"         double precision NOT NULL,
  "notes"       text,
  "is_default"  boolean NOT NULL DEFAULT false,
  "is_deleted"  boolean NOT NULL DEFAULT false,
  "created_at"  timestamptz NOT NULL DEFAULT now(),
  "updated_at"  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "customer_addresses_lat_chk" CHECK ("lat" BETWEEN -90 AND 90),
  CONSTRAINT "customer_addresses_lng_chk" CHECK ("lng" BETWEEN -180 AND 180)
);

CREATE INDEX IF NOT EXISTS "customer_addresses_user_idx"
  ON "public"."customer_addresses" ("user_id")
  WHERE NOT "is_deleted";

ALTER TABLE "public"."customer_addresses" ENABLE ROW LEVEL SECURITY;

-- Customers can read their own rows. All writes go through the SECURITY
-- DEFINER functions below, so no insert/update/delete policy is granted.
DROP POLICY IF EXISTS "customer_addresses_select_own" ON "public"."customer_addresses";
CREATE POLICY "customer_addresses_select_own"
  ON "public"."customer_addresses"
  FOR SELECT TO authenticated
  USING ("user_id" = auth.uid());

GRANT SELECT ON TABLE "public"."customer_addresses" TO "authenticated";
GRANT ALL    ON TABLE "public"."customer_addresses" TO "service_role";


/* ---------- list ---------- */
CREATE OR REPLACE FUNCTION "public"."get_my_addresses"()
RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET "search_path" TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
           'id',         a.id,
           'label',      a.label,
           'address',    a.address,
           'lat',        a.lat,
           'lng',        a.lng,
           'notes',      a.notes,
           'is_default', a.is_default
         ) ORDER BY a.is_default DESC, a.updated_at DESC), '[]'::jsonb)
  INTO result
  FROM customer_addresses a
  WHERE a.user_id = v_user_id
    AND NOT a.is_deleted;

  RETURN result;
END;
$$;

ALTER FUNCTION "public"."get_my_addresses"() OWNER TO "postgres";
REVOKE ALL ON FUNCTION "public"."get_my_addresses"() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."get_my_addresses"() TO "authenticated", "service_role";


/* ---------- create / update ----------
   p_id NULL  -> create (max 10 active addresses per customer)
   p_id given -> update that address, only if it belongs to the caller
   Returns the saved row.
*/
CREATE OR REPLACE FUNCTION "public"."upsert_my_address"(
  "p_id"         uuid,
  "p_label"      text,
  "p_address"    text,
  "p_lat"        double precision,
  "p_lng"        double precision,
  "p_notes"      text DEFAULT NULL,
  "p_is_default" boolean DEFAULT false
) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET "search_path" TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_count   integer;
  v_row     customer_addresses;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  IF p_address IS NULL OR btrim(p_address) = '' THEN
    RAISE EXCEPTION 'ERR_ADDRESS_REQUIRED'
      USING HINT = 'Please enter an address';
  END IF;
  IF p_lat IS NULL OR p_lng IS NULL THEN
    RAISE EXCEPTION 'ERR_ADDRESS_LOCATION_REQUIRED'
      USING HINT = 'Please choose the address on the map';
  END IF;

  IF p_id IS NULL THEN
    SELECT count(*) INTO v_count
    FROM customer_addresses
    WHERE user_id = v_user_id AND NOT is_deleted;

    IF v_count >= 10 THEN
      RAISE EXCEPTION 'ERR_TOO_MANY_ADDRESSES'
        USING HINT = 'You can save up to 10 addresses. Delete one to add another.';
    END IF;

    -- The first address a customer saves becomes their default.
    IF v_count = 0 THEN
      p_is_default := true;
    END IF;
  ELSE
    PERFORM 1 FROM customer_addresses
    WHERE id = p_id AND user_id = v_user_id AND NOT is_deleted;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'ERR_ADDRESS_NOT_FOUND'
        USING HINT = 'Address not found';
    END IF;
  END IF;

  IF p_is_default THEN
    UPDATE customer_addresses
       SET is_default = false, updated_at = now()
     WHERE user_id = v_user_id AND is_default AND id IS DISTINCT FROM p_id;
  END IF;

  IF p_id IS NULL THEN
    INSERT INTO customer_addresses
      (user_id, label, address, lat, lng, notes, is_default)
    VALUES
      (v_user_id, NULLIF(btrim(p_label), ''), btrim(p_address), p_lat, p_lng,
       NULLIF(btrim(p_notes), ''), p_is_default)
    RETURNING * INTO v_row;
  ELSE
    UPDATE customer_addresses
       SET label      = NULLIF(btrim(p_label), ''),
           address    = btrim(p_address),
           lat        = p_lat,
           lng        = p_lng,
           notes      = NULLIF(btrim(p_notes), ''),
           is_default = p_is_default,
           updated_at = now()
     WHERE id = p_id AND user_id = v_user_id
    RETURNING * INTO v_row;
  END IF;

  RETURN jsonb_build_object(
    'id',         v_row.id,
    'label',      v_row.label,
    'address',    v_row.address,
    'lat',        v_row.lat,
    'lng',        v_row.lng,
    'notes',      v_row.notes,
    'is_default', v_row.is_default
  );
END;
$$;

ALTER FUNCTION "public"."upsert_my_address"(uuid, text, text, double precision, double precision, text, boolean) OWNER TO "postgres";
REVOKE ALL ON FUNCTION "public"."upsert_my_address"(uuid, text, text, double precision, double precision, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."upsert_my_address"(uuid, text, text, double precision, double precision, text, boolean)
  TO "authenticated", "service_role";


/* ---------- soft delete ----------
   Marks the address as deleted; the row is kept. If it was the default, the
   most recently updated remaining address becomes the default.
*/
CREATE OR REPLACE FUNCTION "public"."delete_my_address"("p_id" uuid)
RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET "search_path" TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  UPDATE customer_addresses
     SET is_deleted = true, is_default = false, updated_at = now()
   WHERE id = p_id AND user_id = v_user_id AND NOT is_deleted;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ERR_ADDRESS_NOT_FOUND'
      USING HINT = 'Address not found';
  END IF;

  -- Keep one default if any address remains.
  UPDATE customer_addresses
     SET is_default = true, updated_at = now()
   WHERE id = (
     SELECT id FROM customer_addresses
      WHERE user_id = v_user_id AND NOT is_deleted
      ORDER BY updated_at DESC
      LIMIT 1
   )
   AND NOT EXISTS (
     SELECT 1 FROM customer_addresses
      WHERE user_id = v_user_id AND NOT is_deleted AND is_default
   );

  RETURN jsonb_build_object('success', true);
END;
$$;

ALTER FUNCTION "public"."delete_my_address"(uuid) OWNER TO "postgres";
REVOKE ALL ON FUNCTION "public"."delete_my_address"(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."delete_my_address"(uuid) TO "authenticated", "service_role";
