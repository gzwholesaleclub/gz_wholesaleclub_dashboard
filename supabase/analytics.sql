create or replace view public.location_sales_summary as
select
  pl.id as pickup_location_id,
  pl.name as pickup_location_name,

  count(o.id) as total_orders,

  count(o.id) filter (where o.status = 'completed') as completed_orders,

  coalesce(sum(o.total_amount) filter (where o.status = 'completed'), 0)
    as total_sales_amount,

  coalesce(sum(pt.point) filter (
    where pt.transaction_type = 'purchase_earned'
  ), 0) as total_points_earned

from pickup_locations pl
left join orders o
  on o.pickup_location_id = pl.id
left join point_transactions pt
  on pt.related_order_id = o.id
group by pl.id, pl.name;


create or replace view public.brand_points_summary as
select
  b.id as brand_id,
  b.name_en as brand_name,

  coalesce(sum(oi.points_earned_at_purchase * oi.quantity), 0)
    as total_points_sold

from brands b
join products p on p.brand_id = b.id
join order_items oi on oi.product_id = p.id
join orders o on o.id = oi.order_id
where
  o.status = 'completed'
  and oi.removed_by_agent = false
group by b.id, b.name_en;


create or replace view public.brand_location_points_summary as
select
  pl.id as pickup_location_id,
  pl.name as pickup_location_name,

  b.id as brand_id,
  b.name_en as brand_name,

  coalesce(sum(oi.points_earned_at_purchase * oi.quantity), 0)
    as points_sold

from orders o
join pickup_locations pl on pl.id = o.pickup_location_id
join order_items oi on oi.order_id = o.id
join products p on p.id = oi.product_id
join brands b on b.id = p.brand_id
where
  o.status = 'completed'
  and oi.removed_by_agent = false
group by
  pl.id, pl.name,
  b.id, b.name_en;
