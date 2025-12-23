CREATE OR REPLACE FUNCTION public.cancel_order(
  p_order_id uuid,
  p_reason text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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



CREATE OR REPLACE FUNCTION public.deduct_stock_on_confirm()
RETURNS trigger
LANGUAGE plpgsql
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

CREATE TRIGGER trg_deduct_stock_on_confirm
AFTER UPDATE OF status ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.deduct_stock_on_confirm();




CREATE OR REPLACE FUNCTION public.rollback_stock_on_order_cancel()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  r RECORD;
BEGIN
  -- Run only when status changes to cancelled
  IF NEW.status = 'cancelled'
     AND OLD.status IS DISTINCT FROM NEW.status THEN

    FOR r IN
      SELECT
        oi.product_id,
        oi.quantity
      FROM order_items oi
      WHERE oi.order_id = NEW.id
        AND oi.removed_by_agent = false
    LOOP
      UPDATE products
      SET stock_quantity = stock_quantity + r.quantity
      WHERE id = r.product_id;
    END LOOP;

  END IF;

  RETURN NEW;
END;
$$;


CREATE TRIGGER trg_rollback_stock_on_cancel
AFTER UPDATE OF status ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.rollback_stock_on_order_cancel();

