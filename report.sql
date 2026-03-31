CREATE OR REPLACE FUNCTION "public"."get_user_order_detail"("p_order_id" "uuid") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_user_id uuid := auth.uid();
  result jsonb;
BEGIN
  /* 1️⃣ Security Check */
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM assert_not_blocked();

  /* 2️⃣ Fetch Order Detail */
  SELECT jsonb_build_object(
    'order', jsonb_build_object(
      'order_id', o.id,
      'order_number', o.order_number,
      'status', o.status,
      'payment_method', o.payment_method,
      'subtotal_amount', o.subtotal_amount,
      'tax_amount', o.tax_amount,
      'service_charge_amount', o.service_charge_amount,
      'total_amount', o.total_amount,
      'amount_paid_online', COALESCE(o.amount_paid_online, 0), -- 🆕 Needed for final UI comparison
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
          'product_name_en', pr.name_en,
          'image_url', pr.image_url,
          'quantity', oi.quantity,
          'price_at_purchase', oi.price_at_purchase, -- Historical credit baseline
          'item_tax_at_purchase', oi.tax_amount,
          'removed_by_agent', oi.removed_by_agent,
          'removal_reason', oi.removal_reason,
          
          -- 🆕 Updated Suggested Product Logic
          'suggested_product', CASE 
            WHEN oar.id IS NOT NULL THEN (
              SELECT jsonb_build_object(
                'request_id', oar.id,
                'product_id', spr.id,
                'name_en', spr.name_en,
                'image_url', spr.image_url,
                'live_price', calc.live_price, -- 💰 Live Market Price
                'quantity', oar.suggested_quantity,
                'status', oar.status,
                'note', oar.note,
                
                -- 🆕 Net Delta Calculation
                'substitution_data', jsonb_build_object(
                  'original_item_credit', calc.credit_total,
                  'new_item_cost', calc.debit_total,
                  'balance_difference', (calc.debit_total - calc.credit_total),
                  'action_label', CASE 
                    WHEN calc.debit_total > calc.credit_total THEN 'PAY_EXTRA'
                    WHEN calc.debit_total < calc.credit_total THEN 'REFUND_DUE'
                    ELSE 'EVEN_EXCHANGE'
                  END
                )
              )
              FROM products spr
              LEFT JOIN taxes st ON st.id = spr.tax_id
              CROSS JOIN LATERAL (
                SELECT 
                  -- Live price from the offer function
                  get_product_offer_price(spr.id) as live_price,
                  -- Total Credit (Historical Price * Qty + Historical Tax)
                  (oi.price_at_purchase * oi.quantity) + oi.tax_amount as credit_total,
                  -- Total Debit (Live Price * Suggested Qty + Live Tax)
                  (get_product_offer_price(spr.id) * oar.suggested_quantity) + 
                  ROUND(((get_product_offer_price(spr.id) * oar.suggested_quantity) * (COALESCE(st.percentage, 0) / 100)), 2) as debit_total
              ) calc
              WHERE spr.id = oar.suggested_product_id
            )
            ELSE NULL 
          END
        )
        ORDER BY oi.created_at
      )
      FROM order_items oi
      JOIN products pr ON pr.id = oi.product_id
      LEFT JOIN order_alternative_requests oar ON oar.order_item_id = oi.id
      WHERE oi.order_id = o.id
    ), '[]'::jsonb)

  )
  INTO result
  FROM orders o
  JOIN pickup_locations pl ON pl.id = o.pickup_location_id
  WHERE o.id = p_order_id 
    AND o.user_id = v_user_id;

  /* 3️⃣ Validation */
  IF result IS NULL THEN
    RAISE EXCEPTION 'Order not found or unauthorized access';
  END IF;

  RETURN result;
END;$$;