-- Delivery support, part 5: fulfilment info for the agent app.
--
-- ADDITIVE ONLY. Creates one NEW read-only function. It does not alter,
-- replace, drop or delete any existing function, table, column or row, and it
-- does not write any data. Safe to apply to production.
--
-- Why a new function instead of changing get_agent_orders /
-- get_agent_order_detail: the live definitions of those functions may be newer
-- than the copies in this repo (see 20261125100000_customer_delivery_read_rpcs.sql).
-- Re-creating them from the repo copy could silently remove fields production
-- returns today. The agent app calls this function alongside the existing ones
-- and merges the results by order_id.


/* ---------- Fulfilment info for orders at the agent's location ----------
   p_order_id NULL  -> one row per order at the agent's location (orders list)
   p_order_id given -> only that order, if it belongs to the agent's location (detail)
   p_fulfillment_type NULL -> both; 'pickup' or 'delivery' to filter the list
*/
CREATE OR REPLACE FUNCTION "public"."get_agent_orders_fulfilment"(
  "p_order_id"         uuid DEFAULT NULL,
  "p_fulfillment_type" "public"."fulfillment_type" DEFAULT NULL
) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET "search_path" TO 'public'
AS $$
DECLARE
  v_agent_id    uuid := auth.uid();
  v_location_id uuid;
  result jsonb;
BEGIN
  IF v_agent_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  SELECT assigned_location_id
  INTO v_location_id
  FROM profiles
  WHERE id = v_agent_id
    AND role = 'agent';

  IF v_location_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: not an agent or no pickup location assigned'
      USING HINT = 'Unauthorized: not an agent or no pickup location assigned';
  END IF;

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
  WHERE o.pickup_location_id = v_location_id          -- agent's location only
    AND (p_order_id IS NULL OR o.id = p_order_id)
    AND (p_fulfillment_type IS NULL OR o.fulfillment_type = p_fulfillment_type);

  RETURN result;
END;
$$;

ALTER FUNCTION "public"."get_agent_orders_fulfilment"(uuid, "public"."fulfillment_type") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."get_agent_orders_fulfilment"(uuid, "public"."fulfillment_type") FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."get_agent_orders_fulfilment"(uuid, "public"."fulfillment_type")
  TO "authenticated", "service_role";
