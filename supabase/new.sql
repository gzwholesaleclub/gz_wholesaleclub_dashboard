insert into storage.buckets (id, name, public)
select 'images', 'images', true
where not exists (
  select 1 from storage.buckets where id = 'images'
);



CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- CREATE OR REPLACE FUNCTION public.is_admin()
-- RETURNS boolean
-- LANGUAGE sql
-- STABLE
-- AS $$
--   SELECT EXISTS (
--     SELECT 1
--     FROM public.profiles
--     WHERE id = auth.uid()
--       AND role = 'admin'
--   );
-- $$;

-- ALTER FUNCTION public.is_admin() OWNER TO postgres;

-- COMMENT ON FUNCTION public.is_admin()
-- IS 'Returns true if the current authenticated user has admin role.';


-- CREATE POLICY "Admins can upload images"
--   ON storage.objects
--   FOR INSERT
--   WITH CHECK (
--     bucket_id = 'images' 
--     AND is_admin()
--   );

-- -- Allow admins to view files in images bucket
-- CREATE POLICY "Admins can view images"
--   ON storage.objects
--   FOR SELECT
--   USING (
--     bucket_id = 'images' 
--     AND is_admin()
--   );

-- -- Allow admins to update files in images bucket
-- CREATE POLICY "Admins can update images"
--   ON storage.objects
--   FOR UPDATE
--   USING (
--     bucket_id = 'images' 
--     AND is_admin()
--   )
--   WITH CHECK (
--     bucket_id = 'images' 
--     AND is_admin()
--   );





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
