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








create or replace function public.cancel_prepay_plan(p_plan_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_total_deposited numeric := 0;
  v_points_used integer := 0;
  v_used_value numeric := 0;
  v_refund numeric := 0;
begin
  -- Lock plan
  select user_id
  into v_user_id
  from prepay_plans
  where id = p_plan_id
    and status = 'active'
  for update;

  if not found then
    raise exception 'Active plan not found';
  end if;

  -- Total deposited
  select coalesce(sum(amount), 0)
  into v_total_deposited
  from prepay_payments
  where prepay_plan_id = p_plan_id
    and status = 'success';

  -- Points already used
  select coalesce(points_used, 0)
  into v_points_used
  from profiles
  where id = v_user_id;

  -- Convert used points to money
  v_used_value := v_points_used / 100.0;

  -- Calculate refund
  v_refund := greatest(v_total_deposited - v_used_value, 0);

  -- Zero out points
  update profiles
  set points = 0
  where id = v_user_id;

  -- Cancel plan
  update prepay_plans
  set
    status = 'cancelled',
    cancelled_at = now(),
    refund_amount = v_refund
  where id = p_plan_id;

  return jsonb_build_object(
    'status', 'cancelled',
    'total_deposited', v_total_deposited,
    'points_used', v_points_used,
    'used_value', v_used_value,
    'refund_amount', v_refund
  );
end;
$$;
