CREATE OR REPLACE FUNCTION "public"."recalculate_order_total"("p_order_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_subtotal numeric(10,2);
  v_total_tax numeric(10,2);
  v_grand_total numeric(10,2);
  v_online_paid numeric(10,2);
  v_online_status public.payment_status;
BEGIN
  /* -----------------------------------------------------------
     1️⃣ Sum up the items and tax from order_items
  ----------------------------------------------------------- */
  SELECT 
    COALESCE(SUM(oi.price_at_purchase * oi.quantity), 0),
    COALESCE(SUM(oi.tax_amount), 0)
  INTO v_subtotal, v_total_tax
  FROM order_items oi
  WHERE oi.order_id = p_order_id
    AND oi.removed_by_agent = false;

  v_grand_total := v_subtotal + v_total_tax;

  /* -----------------------------------------------------------
     2️⃣ Fetch current online payment info
  ----------------------------------------------------------- */
  SELECT 
    COALESCE(amount_paid_online, 0), 
    online_payment_status
  INTO v_online_paid, v_online_status
  FROM orders
  WHERE id = p_order_id;

  /* -----------------------------------------------------------
     3️⃣ Update the Order Table (Negative Balance Allowed)
  ----------------------------------------------------------- */
  UPDATE orders
  SET
    subtotal_amount = v_subtotal,
    tax_amount = v_total_tax,
    service_charge_amount = 0,
    total_amount = v_grand_total,
    
    -- If success, we subtract PAID from TOTAL. 
    -- If PAID > TOTAL, result is negative (Credit).
    cash_balance_due = CASE 
      WHEN v_online_status = 'success' THEN 
        v_grand_total - v_online_paid
      ELSE 
        v_grand_total
    END,
    
    updated_at = now()
  WHERE id = p_order_id;
END;
$$;