-- Delivery support, part 3: read-only RPCs for the customer app.
--
-- ADDITIVE ONLY. This migration creates two NEW functions. It does not alter,
-- replace, drop or delete any existing function, table, column or row, and it
-- does not write any data. Safe to apply to production.
--
-- Why new functions instead of changing get_user_orders / get_user_order_detail
-- / get_checkout_details / get_all_pickup_locations: the live definitions of
-- those functions are newer than the copies in this repo (the customer app
-- reads fields such as service_charge_amount and cash_balance_due that are not
-- in supabase/schema.sql). Re-creating them from the repo copy could silently
-- remove fields production returns today. The customer app calls these new
-- functions alongside the existing ones and merges the results.


/* ---------- 1. Fulfilment info for the caller's own orders ----------
   p_order_id NULL  -> one row per order of the signed-in customer (orders list)
   p_order_id given -> only that order, if it belongs to the customer (detail)
*/
CREATE OR REPLACE FUNCTION "public"."get_my_orders_fulfilment"(
  "p_order_id" uuid DEFAULT NULL
) RETURNS jsonb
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
           'order_id',           o.id,
           'fulfillment_type',   o.fulfillment_type,
           'delivery_fee',       o.delivery_fee,
           'delivery_address',   o.delivery_address,
           'delivery_notes',     o.delivery_notes,
           'delivery_lat',       o.delivery_lat,
           'delivery_lng',       o.delivery_lng,
           'delivery_zone_name', dz.name
         )), '[]'::jsonb)
  INTO result
  FROM orders o
  LEFT JOIN delivery_zones dz ON dz.id = o.delivery_zone_id
  WHERE o.user_id = v_user_id                       -- ownership check
    AND (p_order_id IS NULL OR o.id = p_order_id);

  RETURN result;
END;
$$;

ALTER FUNCTION "public"."get_my_orders_fulfilment"(uuid) OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."get_my_orders_fulfilment"(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."get_my_orders_fulfilment"(uuid)
  TO "authenticated", "service_role";


/* ---------- 2. Which locations offer pickup / delivery ----------
   Same visibility as get_all_pickup_locations (active, not deleted); safe for
   guests because it exposes only ids and two booleans.
*/
CREATE OR REPLACE FUNCTION "public"."get_pickup_location_fulfilment"()
RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET "search_path" TO 'public'
AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
           'id',               pl.id,
           'pickup_enabled',   pl.pickup_enabled,
           'delivery_enabled', pl.delivery_enabled
         )), '[]'::jsonb)
  INTO result
  FROM pickup_locations pl
  WHERE pl.is_active = true
    AND pl.is_deleted = false;

  RETURN result;
END;
$$;

ALTER FUNCTION "public"."get_pickup_location_fulfilment"() OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."get_pickup_location_fulfilment"() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."get_pickup_location_fulfilment"()
  TO "anon", "authenticated", "service_role";
