-- ============================================================
-- ECOMMERCE REPORTS — RPCs & VIEWS
-- Matches: Sales Report | Agent Report | Product Report
--          Membership Report | Points Ledger
-- All functions are ADMIN-ONLY (is_admin() check)
-- Pagination: p_page (1-based), p_page_size (default 20)
-- Interval: 'daily' | 'weekly' | 'monthly' | 'yearly'
-- ============================================================


-- ============================================================
-- 1. SALES REPORT
--    Tables: orders, order_items, profiles, pickup_locations
--    RPC: get_sales_report
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_sales_report(
  p_interval        text        DEFAULT 'monthly',   -- daily | weekly | monthly | yearly
  p_date_from       date        DEFAULT NULL,
  p_date_to         date        DEFAULT NULL,
  p_location_id     uuid        DEFAULT NULL,
  p_status          text        DEFAULT NULL,        -- pending | confirmed_by_agent | completed | cancelled | rejected
  p_payment_method  text        DEFAULT NULL,        -- points | cash_at_pickup | card
  p_page            int         DEFAULT 1,
  p_page_size       int         DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_offset     int  := (p_page - 1) * p_page_size;
  v_total      int;
  v_rows       jsonb;
  v_summary    jsonb;
  v_period_fmt text;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  -- Period label format based on interval
  v_period_fmt := CASE p_interval
    WHEN 'daily'   THEN 'YYYY-MM-DD'
    WHEN 'weekly'  THEN 'IYYY-"W"IW'
    WHEN 'yearly'  THEN 'YYYY'
    ELSE                'YYYY-MM'          -- monthly (default)
  END;

  -- Total count for pagination
  SELECT COUNT(*)
  INTO v_total
  FROM orders o
  WHERE (p_date_from  IS NULL OR o.created_at::date >= p_date_from)
    AND (p_date_to    IS NULL OR o.created_at::date <= p_date_to)
    AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
    AND (p_status      IS NULL OR o.status::text = p_status)
    AND (p_payment_method IS NULL OR o.payment_method::text = p_payment_method);

  -- Row data
  SELECT COALESCE(jsonb_agg(r), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      to_char(o.created_at, v_period_fmt)           AS period,
      o.order_number,
      p.full_name                                   AS customer_name,
      p.email                                       AS customer_email,
      p.membership_id,
      pl.name                                       AS location_name,
      o.payment_method,
      o.subtotal_amount,
      o.tax_amount,
      o.service_charge_amount,
      o.total_amount,
      o.total_points_redeemed,
      o.status,
      o.cancelled_by,
      o.rejected_reason,
      o.created_at
    FROM orders o
    JOIN profiles        p  ON p.id  = o.user_id
    JOIN pickup_locations pl ON pl.id = o.pickup_location_id
    WHERE (p_date_from     IS NULL OR o.created_at::date >= p_date_from)
      AND (p_date_to       IS NULL OR o.created_at::date <= p_date_to)
      AND (p_location_id   IS NULL OR o.pickup_location_id = p_location_id)
      AND (p_status        IS NULL OR o.status::text = p_status)
      AND (p_payment_method IS NULL OR o.payment_method::text = p_payment_method)
    ORDER BY o.created_at DESC
    LIMIT p_page_size OFFSET v_offset
  ) r;

  -- Summary totals (across the full filtered set, not just current page)
  SELECT jsonb_build_object(
    'total_orders',          COUNT(*),
    'completed_orders',      COUNT(*) FILTER (WHERE o.status = 'completed'),
    'cancelled_orders',      COUNT(*) FILTER (WHERE o.status = 'cancelled'),
    'rejected_orders',       COUNT(*) FILTER (WHERE o.status = 'rejected'),
    'pending_orders',        COUNT(*) FILTER (WHERE o.status = 'pending'),
    'total_revenue',         COALESCE(SUM(o.total_amount)    FILTER (WHERE o.status = 'completed'), 0),
    'total_subtotal',        COALESCE(SUM(o.subtotal_amount) FILTER (WHERE o.status = 'completed'), 0),
    'total_tax',             COALESCE(SUM(o.tax_amount)      FILTER (WHERE o.status = 'completed'), 0),
    'total_service_charge',  COALESCE(SUM(o.service_charge_amount) FILTER (WHERE o.status = 'completed'), 0),
    'total_points_redeemed', COALESCE(SUM(o.total_points_redeemed), 0)
  )
  INTO v_summary
  FROM orders o
  WHERE (p_date_from     IS NULL OR o.created_at::date >= p_date_from)
    AND (p_date_to       IS NULL OR o.created_at::date <= p_date_to)
    AND (p_location_id   IS NULL OR o.pickup_location_id = p_location_id)
    AND (p_status        IS NULL OR o.status::text = p_status)
    AND (p_payment_method IS NULL OR o.payment_method::text = p_payment_method);

  RETURN jsonb_build_object(
    'data',        v_rows,
    'summary',     v_summary,
    'pagination',  jsonb_build_object(
      'total',     v_total,
      'page',      p_page,
      'page_size', p_page_size,
      'total_pages', CEIL(v_total::numeric / p_page_size)
    )
  );
END;
$$;

ALTER FUNCTION public.get_sales_report(text,date,date,uuid,text,text,int,int) OWNER TO postgres;
GRANT EXECUTE ON FUNCTION public.get_sales_report(text,date,date,uuid,text,text,int,int) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_sales_report(text,date,date,uuid,text,text,int,int) TO service_role;


-- Companion view for quick ad-hoc queries / exports (no pagination)
CREATE OR REPLACE VIEW public.sales_report_view
WITH (security_invoker = on)
AS
SELECT
  o.id                        AS order_id,
  o.order_number,
  to_char(o.created_at, 'YYYY-MM-DD') AS order_date,
  to_char(DATE_TRUNC('week',  o.created_at), 'IYYY-"W"IW') AS order_week,
  to_char(o.created_at, 'YYYY-MM')    AS order_month,
  to_char(o.created_at, 'YYYY')       AS order_year,
  p.membership_id,
  p.full_name                 AS customer_name,
  p.email                     AS customer_email,
  pl.id                       AS pickup_location_id,
  pl.name                     AS location_name,
  o.payment_method,
  o.subtotal_amount,
  o.tax_amount,
  o.service_charge_amount,
  o.total_amount,
  o.total_points_redeemed,
  o.status,
  o.cancelled_by,
  o.cancelled_at,
  o.rejected_reason,
  o.created_at,
  o.updated_at
FROM orders o
JOIN profiles         p  ON p.id  = o.user_id
JOIN pickup_locations pl ON pl.id = o.pickup_location_id;

ALTER VIEW public.sales_report_view OWNER TO postgres;
GRANT SELECT ON public.sales_report_view TO authenticated;
GRANT SELECT ON public.sales_report_view TO service_role;


-- ============================================================
-- 2. AGENT-WISE REPORT
--    Tables: profiles (agents), orders, pickup_locations
--    RPC: get_agent_report
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_agent_report(
  p_interval    text  DEFAULT 'monthly',
  p_date_from   date  DEFAULT NULL,
  p_date_to     date  DEFAULT NULL,
  p_agent_id    uuid  DEFAULT NULL,
  p_location_id uuid  DEFAULT NULL,
  p_page        int   DEFAULT 1,
  p_page_size   int   DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_offset  int := (p_page - 1) * p_page_size;
  v_total   int;
  v_rows    jsonb;
  v_summary jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  -- Count distinct agents matching filters
  SELECT COUNT(DISTINCT a.id)
  INTO v_total
  FROM profiles a
  JOIN pickup_locations pl ON pl.id = a.assigned_location_id
  WHERE a.role = 'agent'
    AND a.is_deleted = false
    AND (p_agent_id    IS NULL OR a.id  = p_agent_id)
    AND (p_location_id IS NULL OR pl.id = p_location_id);

  SELECT COALESCE(jsonb_agg(r ORDER BY r.total_orders DESC), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      a.id                                                    AS agent_id,
      a.full_name                                             AS agent_name,
      a.email                                                 AS agent_email,
      pl.id                                                   AS location_id,
      pl.name                                                 AS location_name,
      COUNT(o.id)                                             AS total_orders,
      COUNT(o.id) FILTER (WHERE o.status = 'completed')      AS completed_orders,
      COUNT(o.id) FILTER (WHERE o.status = 'cancelled')      AS cancelled_orders,
      COUNT(o.id) FILTER (WHERE o.status = 'rejected')       AS rejected_orders,
      COUNT(o.id) FILTER (WHERE o.status = 'pending')        AS pending_orders,
      COUNT(o.id) FILTER (WHERE o.status = 'confirmed_by_agent') AS confirmed_orders,
      COALESCE(SUM(o.total_amount) FILTER (WHERE o.status = 'completed'), 0) AS revenue_generated,
      COALESCE(SUM(
        (SELECT SUM(oi.points_earned_at_purchase * oi.quantity)
         FROM order_items oi
         WHERE oi.order_id = o.id AND oi.removed_by_agent = false)
      ) FILTER (WHERE o.status = 'completed'), 0)            AS points_issued,
      ROUND(
        100.0 * COUNT(o.id) FILTER (WHERE o.status = 'completed')
              / NULLIF(COUNT(o.id), 0), 2
      )                                                       AS completion_pct,
      ROUND(
        100.0 * COUNT(o.id) FILTER (WHERE o.status = 'rejected')
              / NULLIF(COUNT(o.id), 0), 2
      )                                                       AS rejection_pct
    FROM profiles a
    JOIN pickup_locations pl ON pl.id = a.assigned_location_id
    LEFT JOIN orders o
      ON  o.pickup_location_id = pl.id
      AND (p_date_from IS NULL OR o.created_at::date >= p_date_from)
      AND (p_date_to   IS NULL OR o.created_at::date <= p_date_to)
    WHERE a.role = 'agent'
      AND a.is_deleted = false
      AND (p_agent_id    IS NULL OR a.id  = p_agent_id)
      AND (p_location_id IS NULL OR pl.id = p_location_id)
    GROUP BY a.id, a.full_name, a.email, pl.id, pl.name
    ORDER BY revenue_generated DESC
    LIMIT p_page_size OFFSET v_offset
  ) r;

  SELECT jsonb_build_object(
    'total_agents',          COUNT(DISTINCT a.id),
    'total_orders_handled',  COUNT(o.id),
    'total_revenue',         COALESCE(SUM(o.total_amount) FILTER (WHERE o.status = 'completed'), 0),
    'overall_completion_pct',ROUND(100.0 * COUNT(o.id) FILTER (WHERE o.status = 'completed') / NULLIF(COUNT(o.id),0), 2),
    'overall_rejection_pct', ROUND(100.0 * COUNT(o.id) FILTER (WHERE o.status = 'rejected')  / NULLIF(COUNT(o.id),0), 2)
  )
  INTO v_summary
  FROM profiles a
  JOIN pickup_locations pl ON pl.id = a.assigned_location_id
  LEFT JOIN orders o
    ON  o.pickup_location_id = pl.id
    AND (p_date_from IS NULL OR o.created_at::date >= p_date_from)
    AND (p_date_to   IS NULL OR o.created_at::date <= p_date_to)
  WHERE a.role = 'agent'
    AND a.is_deleted = false
    AND (p_agent_id    IS NULL OR a.id  = p_agent_id)
    AND (p_location_id IS NULL OR pl.id = p_location_id);

  RETURN jsonb_build_object(
    'data',       v_rows,
    'summary',    v_summary,
    'pagination', jsonb_build_object(
      'total',      v_total,
      'page',       p_page,
      'page_size',  p_page_size,
      'total_pages',CEIL(v_total::numeric / p_page_size)
    )
  );
END;
$$;

ALTER FUNCTION public.get_agent_report(text,date,date,uuid,uuid,int,int) OWNER TO postgres;
GRANT EXECUTE ON FUNCTION public.get_agent_report(text,date,date,uuid,uuid,int,int) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_agent_report(text,date,date,uuid,uuid,int,int) TO service_role;


-- Agent report view
CREATE OR REPLACE VIEW public.agent_report_view
WITH (security_invoker = on)
AS
SELECT
  a.id                                                      AS agent_id,
  a.full_name                                               AS agent_name,
  a.email                                                   AS agent_email,
  pl.id                                                     AS location_id,
  pl.name                                                   AS location_name,
  COUNT(o.id)                                               AS total_orders,
  COUNT(o.id) FILTER (WHERE o.status = 'completed')         AS completed_orders,
  COUNT(o.id) FILTER (WHERE o.status = 'cancelled')         AS cancelled_orders,
  COUNT(o.id) FILTER (WHERE o.status = 'rejected')          AS rejected_orders,
  COALESCE(SUM(o.total_amount) FILTER (WHERE o.status = 'completed'), 0) AS revenue_generated,
  ROUND(100.0 * COUNT(o.id) FILTER (WHERE o.status = 'completed') / NULLIF(COUNT(o.id),0), 2) AS completion_pct,
  ROUND(100.0 * COUNT(o.id) FILTER (WHERE o.status = 'rejected')  / NULLIF(COUNT(o.id),0), 2) AS rejection_pct
FROM profiles a
JOIN pickup_locations pl ON pl.id = a.assigned_location_id
LEFT JOIN orders o ON o.pickup_location_id = pl.id
WHERE a.role = 'agent'
  AND a.is_deleted = false
GROUP BY a.id, a.full_name, a.email, pl.id, pl.name;

ALTER VIEW public.agent_report_view OWNER TO postgres;
GRANT SELECT ON public.agent_report_view TO authenticated;
GRANT SELECT ON public.agent_report_view TO service_role;


-- ============================================================
-- 3. PRODUCT-WISE REPORT
--    Tables: products, order_items, orders, categories,
--            brands, product_inventory, taxes, product_offers
--    RPC: get_product_report
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_product_report(
  p_interval    text  DEFAULT 'monthly',
  p_date_from   date  DEFAULT NULL,
  p_date_to     date  DEFAULT NULL,
  p_location_id uuid  DEFAULT NULL,
  p_category_id uuid  DEFAULT NULL,
  p_brand_id    uuid  DEFAULT NULL,
  p_page        int   DEFAULT 1,
  p_page_size   int   DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_offset  int := (p_page - 1) * p_page_size;
  v_total   int;
  v_rows    jsonb;
  v_summary jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  SELECT COUNT(DISTINCT p.id)
  INTO v_total
  FROM products p
  WHERE p.is_deleted = false
    AND (p_category_id IS NULL OR p.category_id = p_category_id)
    AND (p_brand_id    IS NULL OR p.brand_id    = p_brand_id);

  SELECT COALESCE(jsonb_agg(r ORDER BY r.revenue DESC), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      p.id                                                          AS product_id,
      p.name_en                                                     AS product_name,
      p.name_fr                                                     AS product_name_fr,
      p.price                                                       AS base_price,
      p.quantity_label,
      c.name_en                                                     AS category_name,
      b.name_en                                                     AS brand_name,
      p.is_active,
      -- Sales aggregates (completed orders only)
      COALESCE(SUM(oi.quantity) FILTER (
        WHERE o.status = 'completed'
          AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
          AND (p_date_from   IS NULL OR o.created_at::date  >= p_date_from)
          AND (p_date_to     IS NULL OR o.created_at::date  <= p_date_to)
      ), 0)                                                         AS units_sold,
      COALESCE(SUM(oi.price_at_purchase * oi.quantity) FILTER (
        WHERE o.status = 'completed'
          AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
          AND (p_date_from   IS NULL OR o.created_at::date  >= p_date_from)
          AND (p_date_to     IS NULL OR o.created_at::date  <= p_date_to)
      ), 0)                                                         AS revenue,
      COALESCE(SUM(oi.tax_amount) FILTER (
        WHERE o.status = 'completed'
          AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
          AND (p_date_from   IS NULL OR o.created_at::date  >= p_date_from)
          AND (p_date_to     IS NULL OR o.created_at::date  <= p_date_to)
      ), 0)                                                         AS tax_collected,
      COALESCE(SUM(oi.points_earned_at_purchase * oi.quantity) FILTER (
        WHERE o.status = 'completed' AND oi.removed_by_agent = false
          AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
          AND (p_date_from   IS NULL OR o.created_at::date  >= p_date_from)
          AND (p_date_to     IS NULL OR o.created_at::date  <= p_date_to)
      ), 0)                                                         AS points_issued,
      -- Avg price across completed sales
      ROUND(
        AVG(oi.price_at_purchase) FILTER (
          WHERE o.status = 'completed'
            AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
            AND (p_date_from   IS NULL OR o.created_at::date  >= p_date_from)
            AND (p_date_to     IS NULL OR o.created_at::date  <= p_date_to)
        ), 2
      )                                                             AS avg_sale_price,
      -- Stock: sum across all locations, or specific location
      COALESCE((
        SELECT SUM(pi.stock_quantity)
        FROM product_inventory pi
        WHERE pi.product_id = p.id
          AND (p_location_id IS NULL OR pi.pickup_location_id = p_location_id)
      ), 0)                                                         AS stock_remaining,
      -- Active offer flag
      EXISTS (
        SELECT 1 FROM product_offers po
        WHERE po.product_id = p.id
          AND po.is_active   = true
          AND po.is_deleted  = false
          AND po.start_date <= now()
          AND (po.end_date IS NULL OR po.end_date >= now())
      )                                                             AS has_active_offer
    FROM products p
    LEFT JOIN categories      c   ON c.id  = p.category_id
    LEFT JOIN brands          b   ON b.id  = p.brand_id
    LEFT JOIN order_items     oi  ON oi.product_id = p.id
    LEFT JOIN orders          o   ON o.id  = oi.order_id
    WHERE p.is_deleted = false
      AND (p_category_id IS NULL OR p.category_id = p_category_id)
      AND (p_brand_id    IS NULL OR p.brand_id    = p_brand_id)
    GROUP BY p.id, p.name_en, p.name_fr, p.price, p.quantity_label,
             c.name_en, b.name_en, p.is_active
    ORDER BY revenue DESC
    LIMIT p_page_size OFFSET v_offset
  ) r;

  SELECT jsonb_build_object(
    'total_products',     COUNT(DISTINCT p.id),
    'total_units_sold',   COALESCE(SUM(oi.quantity) FILTER (WHERE o.status = 'completed'), 0),
    'total_revenue',      COALESCE(SUM(oi.price_at_purchase * oi.quantity) FILTER (WHERE o.status = 'completed'), 0),
    'total_tax_collected',COALESCE(SUM(oi.tax_amount) FILTER (WHERE o.status = 'completed'), 0),
    'total_points_issued',COALESCE(SUM(oi.points_earned_at_purchase * oi.quantity) FILTER (WHERE o.status = 'completed' AND oi.removed_by_agent = false), 0)
  )
  INTO v_summary
  FROM products p
  LEFT JOIN order_items oi ON oi.product_id = p.id
  LEFT JOIN orders      o  ON o.id = oi.order_id
    AND (p_location_id IS NULL OR o.pickup_location_id = p_location_id)
    AND (p_date_from   IS NULL OR o.created_at::date  >= p_date_from)
    AND (p_date_to     IS NULL OR o.created_at::date  <= p_date_to)
  WHERE p.is_deleted = false
    AND (p_category_id IS NULL OR p.category_id = p_category_id)
    AND (p_brand_id    IS NULL OR p.brand_id    = p_brand_id);

  RETURN jsonb_build_object(
    'data',       v_rows,
    'summary',    v_summary,
    'pagination', jsonb_build_object(
      'total',      v_total,
      'page',       p_page,
      'page_size',  p_page_size,
      'total_pages',CEIL(v_total::numeric / p_page_size)
    )
  );
END;
$$;

ALTER FUNCTION public.get_product_report(text,date,date,uuid,uuid,uuid,int,int) OWNER TO postgres;
GRANT EXECUTE ON FUNCTION public.get_product_report(text,date,date,uuid,uuid,uuid,int,int) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_product_report(text,date,date,uuid,uuid,uuid,int,int) TO service_role;


-- Product report view
CREATE OR REPLACE VIEW public.product_report_view
WITH (security_invoker = on)
AS
SELECT
  p.id                  AS product_id,
  p.name_en             AS product_name,
  p.name_fr             AS product_name_fr,
  p.price               AS base_price,
  p.quantity_label,
  p.is_active,
  c.id                  AS category_id,
  c.name_en             AS category_name,
  b.id                  AS brand_id,
  b.name_en             AS brand_name,
  COALESCE(SUM(oi.quantity)                      FILTER (WHERE o.status = 'completed'), 0) AS units_sold,
  COALESCE(SUM(oi.price_at_purchase * oi.quantity) FILTER (WHERE o.status = 'completed'), 0) AS revenue,
  COALESCE(SUM(oi.tax_amount)                    FILTER (WHERE o.status = 'completed'), 0) AS tax_collected,
  COALESCE(SUM(oi.points_earned_at_purchase * oi.quantity) FILTER (WHERE o.status = 'completed' AND oi.removed_by_agent = false), 0) AS points_issued,
  COALESCE((SELECT SUM(pi.stock_quantity) FROM product_inventory pi WHERE pi.product_id = p.id), 0) AS stock_remaining,
  EXISTS (
    SELECT 1 FROM product_offers po
    WHERE po.product_id = p.id AND po.is_active = true AND po.is_deleted = false
      AND po.start_date <= now() AND (po.end_date IS NULL OR po.end_date >= now())
  ) AS has_active_offer
FROM products p
LEFT JOIN categories  c  ON c.id = p.category_id
LEFT JOIN brands      b  ON b.id = p.brand_id
LEFT JOIN order_items oi ON oi.product_id = p.id
LEFT JOIN orders      o  ON o.id = oi.order_id
WHERE p.is_deleted = false
GROUP BY p.id, p.name_en, p.name_fr, p.price, p.quantity_label, p.is_active,
         c.id, c.name_en, b.id, b.name_en;

ALTER VIEW public.product_report_view OWNER TO postgres;
GRANT SELECT ON public.product_report_view TO authenticated;
GRANT SELECT ON public.product_report_view TO service_role;


-- ============================================================
-- 4. MEMBERSHIP REPORT
--    Tables: profiles, membership_payments, orders
--    RPC: get_membership_report
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_membership_report(
  p_interval        text  DEFAULT 'monthly',
  p_date_from       date  DEFAULT NULL,
  p_date_to         date  DEFAULT NULL,
  p_location_id     uuid  DEFAULT NULL,   -- filters by membership_payments.pickup_location_id
  p_membership_type text  DEFAULT NULL,   -- none | regular | silver_prepay | gold_prepay
  p_membership_status text DEFAULT NULL,  -- pending_payment | active | expired | cancelled
  p_page            int   DEFAULT 1,
  p_page_size       int   DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_offset  int := (p_page - 1) * p_page_size;
  v_total   int;
  v_rows    jsonb;
  v_summary jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  SELECT COUNT(*)
  INTO v_total
  FROM profiles p
  LEFT JOIN membership_payments mp
    ON mp.user_id = p.id AND mp.status = 'success'
  WHERE p.role = 'customer'
    AND p.is_deleted = false
    AND (p_membership_type   IS NULL OR p.membership_type::text   = p_membership_type)
    AND (p_membership_status IS NULL OR p.membership_status::text = p_membership_status)
    AND (p_date_from IS NULL OR p.membership_start_date >= p_date_from)
    AND (p_date_to   IS NULL OR p.membership_start_date <= p_date_to)
    AND (p_location_id IS NULL OR mp.pickup_location_id = p_location_id);

  SELECT COALESCE(jsonb_agg(r), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      p.membership_id,
      p.full_name,
      p.email,
      p.gender,
      p.city,
      p.state,
      -- Location from most recent successful payment
      (SELECT pl.name
       FROM membership_payments mp2
       JOIN pickup_locations pl ON pl.id = mp2.pickup_location_id
       WHERE mp2.user_id = p.id AND mp2.status = 'success'
       ORDER BY mp2.created_at DESC LIMIT 1)               AS location_name,
      p.membership_type,
      p.membership_status,
      p.membership_start_date,
      p.membership_end_date,
      -- Total paid (sum of all successful membership payments)
      COALESCE((
        SELECT SUM(mp3.amount)
        FROM membership_payments mp3
        WHERE mp3.user_id = p.id AND mp3.status = 'success'
      ), 0)                                                AS total_membership_paid,
      -- Order stats
      (SELECT COUNT(*) FROM orders o
       WHERE o.user_id = p.id AND o.status = 'completed'
         AND (p_date_from IS NULL OR o.created_at::date >= p_date_from)
         AND (p_date_to   IS NULL OR o.created_at::date <= p_date_to))
                                                           AS total_orders,
      (SELECT COALESCE(SUM(o.total_amount), 0) FROM orders o
       WHERE o.user_id = p.id AND o.status = 'completed'
         AND (p_date_from IS NULL OR o.created_at::date >= p_date_from)
         AND (p_date_to   IS NULL OR o.created_at::date <= p_date_to))
                                                           AS total_spent,
      p.total_points                                       AS current_points_balance,
      p.created_at                                         AS member_since
    FROM profiles p
    LEFT JOIN membership_payments mp
      ON mp.user_id = p.id AND mp.status = 'success'
    WHERE p.role = 'customer'
      AND p.is_deleted = false
      AND (p_membership_type   IS NULL OR p.membership_type::text   = p_membership_type)
      AND (p_membership_status IS NULL OR p.membership_status::text = p_membership_status)
      AND (p_date_from IS NULL OR p.membership_start_date >= p_date_from)
      AND (p_date_to   IS NULL OR p.membership_start_date <= p_date_to)
      AND (p_location_id IS NULL OR mp.pickup_location_id = p_location_id)
    GROUP BY p.id
    ORDER BY p.membership_start_date DESC NULLS LAST
    LIMIT p_page_size OFFSET v_offset
  ) r;

  SELECT jsonb_build_object(
    'total_members',         COUNT(*),
    'active_members',        COUNT(*) FILTER (WHERE p.membership_status = 'active'),
    'expired_members',       COUNT(*) FILTER (WHERE p.membership_status = 'expired'),
    'cancelled_members',     COUNT(*) FILTER (WHERE p.membership_status = 'cancelled'),
    'regular_members',       COUNT(*) FILTER (WHERE p.membership_type   = 'regular'),
    'silver_prepay_members', COUNT(*) FILTER (WHERE p.membership_type   = 'silver_prepay'),
    'gold_prepay_members',   COUNT(*) FILTER (WHERE p.membership_type   = 'gold_prepay'),
    'total_membership_revenue', COALESCE((
      SELECT SUM(mp4.amount) FROM membership_payments mp4
      WHERE mp4.status = 'success'
        AND (p_location_id IS NULL OR mp4.pickup_location_id = p_location_id)
    ), 0)
  )
  INTO v_summary
  FROM profiles p
  WHERE p.role = 'customer'
    AND p.is_deleted = false
    AND (p_membership_type   IS NULL OR p.membership_type::text   = p_membership_type)
    AND (p_membership_status IS NULL OR p.membership_status::text = p_membership_status)
    AND (p_date_from IS NULL OR p.membership_start_date >= p_date_from)
    AND (p_date_to   IS NULL OR p.membership_start_date <= p_date_to);

  RETURN jsonb_build_object(
    'data',       v_rows,
    'summary',    v_summary,
    'pagination', jsonb_build_object(
      'total',      v_total,
      'page',       p_page,
      'page_size',  p_page_size,
      'total_pages',CEIL(v_total::numeric / p_page_size)
    )
  );
END;
$$;

ALTER FUNCTION public.get_membership_report(text,date,date,uuid,text,text,int,int) OWNER TO postgres;
GRANT EXECUTE ON FUNCTION public.get_membership_report(text,date,date,uuid,text,text,int,int) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_membership_report(text,date,date,uuid,text,text,int,int) TO service_role;


-- Membership report view
CREATE OR REPLACE VIEW public.membership_report_view
WITH (security_invoker = on)
AS
SELECT
  p.id                    AS user_id,
  p.membership_id,
  p.full_name,
  p.email,
  p.gender,
  p.city,
  p.state,
  p.membership_type,
  p.membership_status,
  p.membership_start_date,
  p.membership_end_date,
  p.total_points          AS current_points_balance,
  p.created_at            AS member_since,
  COALESCE((
    SELECT SUM(mp.amount) FROM membership_payments mp
    WHERE mp.user_id = p.id AND mp.status = 'success'
  ), 0)                   AS total_membership_paid,
  (SELECT COUNT(*) FROM orders o WHERE o.user_id = p.id AND o.status = 'completed') AS total_orders,
  (SELECT COALESCE(SUM(o.total_amount),0) FROM orders o WHERE o.user_id = p.id AND o.status = 'completed') AS total_spent
FROM profiles p
WHERE p.role = 'customer'
  AND p.is_deleted = false;

ALTER VIEW public.membership_report_view OWNER TO postgres;
GRANT SELECT ON public.membership_report_view TO authenticated;
GRANT SELECT ON public.membership_report_view TO service_role;


-- ============================================================
-- 5. POINTS LEDGER REPORT
--    Tables: point_transactions, profiles, orders
--    RPC: get_points_report
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_points_report(
  p_interval        text  DEFAULT 'monthly',
  p_date_from       date  DEFAULT NULL,
  p_date_to         date  DEFAULT NULL,
  p_location_id     uuid  DEFAULT NULL,
  p_transaction_type text DEFAULT NULL,  -- purchase_earned | weekly_bonus | referral_bonus | redeemed_for_purchase | refund
  p_page            int   DEFAULT 1,
  p_page_size       int   DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_offset  int := (p_page - 1) * p_page_size;
  v_total   int;
  v_rows    jsonb;
  v_summary jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  SELECT COUNT(*)
  INTO v_total
  FROM point_transactions pt
  JOIN profiles p ON p.id = pt.user_id
  LEFT JOIN orders o ON o.id = pt.related_order_id
  WHERE (p_date_from        IS NULL OR pt.created_at::date  >= p_date_from)
    AND (p_date_to          IS NULL OR pt.created_at::date  <= p_date_to)
    AND (p_transaction_type IS NULL OR pt.transaction_type::text = p_transaction_type)
    AND (p_location_id      IS NULL OR o.pickup_location_id = p_location_id);

  SELECT COALESCE(jsonb_agg(r), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      pt.id                       AS transaction_id,
      p.membership_id,
      p.full_name                 AS customer_name,
      p.email                     AS customer_email,
      pt.transaction_type,
      pt.point,
      pt.description,
      o.order_number              AS related_order_number,
      pl.name                     AS location_name,
      pt.created_at
    FROM point_transactions pt
    JOIN profiles p ON p.id = pt.user_id
    LEFT JOIN orders          o  ON o.id  = pt.related_order_id
    LEFT JOIN pickup_locations pl ON pl.id = o.pickup_location_id
    WHERE (p_date_from        IS NULL OR pt.created_at::date  >= p_date_from)
      AND (p_date_to          IS NULL OR pt.created_at::date  <= p_date_to)
      AND (p_transaction_type IS NULL OR pt.transaction_type::text = p_transaction_type)
      AND (p_location_id      IS NULL OR o.pickup_location_id = p_location_id)
    ORDER BY pt.created_at DESC
    LIMIT p_page_size OFFSET v_offset
  ) r;

  SELECT jsonb_build_object(
    'total_transactions',    COUNT(*),
    'total_points_issued',   COALESCE(SUM(pt.point) FILTER (WHERE pt.point > 0), 0),
    'total_points_redeemed', ABS(COALESCE(SUM(pt.point) FILTER (WHERE pt.point < 0 AND pt.transaction_type = 'redeemed_for_purchase'), 0)),
    'net_points',            COALESCE(SUM(pt.point), 0),
    'purchase_earned',       COALESCE(SUM(pt.point) FILTER (WHERE pt.transaction_type = 'purchase_earned'), 0),
    'weekly_bonus',          COALESCE(SUM(pt.point) FILTER (WHERE pt.transaction_type = 'weekly_bonus'), 0),
    'referral_bonus',        COALESCE(SUM(pt.point) FILTER (WHERE pt.transaction_type = 'referral_bonus'), 0),
    'redeemed',              ABS(COALESCE(SUM(pt.point) FILTER (WHERE pt.transaction_type = 'redeemed_for_purchase'), 0)),
    'refund_points',         COALESCE(SUM(pt.point) FILTER (WHERE pt.transaction_type = 'refund'), 0)
  )
  INTO v_summary
  FROM point_transactions pt
  JOIN profiles p ON p.id = pt.user_id
  LEFT JOIN orders o ON o.id = pt.related_order_id
  WHERE (p_date_from        IS NULL OR pt.created_at::date  >= p_date_from)
    AND (p_date_to          IS NULL OR pt.created_at::date  <= p_date_to)
    AND (p_transaction_type IS NULL OR pt.transaction_type::text = p_transaction_type)
    AND (p_location_id      IS NULL OR o.pickup_location_id = p_location_id);

  RETURN jsonb_build_object(
    'data',       v_rows,
    'summary',    v_summary,
    'pagination', jsonb_build_object(
      'total',      v_total,
      'page',       p_page,
      'page_size',  p_page_size,
      'total_pages',CEIL(v_total::numeric / p_page_size)
    )
  );
END;
$$;

ALTER FUNCTION public.get_points_report(text,date,date,uuid,text,int,int) OWNER TO postgres;
GRANT EXECUTE ON FUNCTION public.get_points_report(text,date,date,uuid,text,int,int) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_points_report(text,date,date,uuid,text,int,int) TO service_role;


-- Points ledger view
CREATE OR REPLACE VIEW public.points_ledger_view
WITH (security_invoker = on)
AS
SELECT
  pt.id                   AS transaction_id,
  p.membership_id,
  p.full_name             AS customer_name,
  p.email                 AS customer_email,
  pt.transaction_type,
  pt.point,
  pt.description,
  o.order_number          AS related_order_number,
  pl.name                 AS location_name,
  pt.created_at
FROM point_transactions pt
JOIN profiles          p  ON p.id  = pt.user_id
LEFT JOIN orders       o  ON o.id  = pt.related_order_id
LEFT JOIN pickup_locations pl ON pl.id = o.pickup_location_id;

ALTER VIEW public.points_ledger_view OWNER TO postgres;
GRANT SELECT ON public.points_ledger_view TO authenticated;
GRANT SELECT ON public.points_ledger_view TO service_role;


-- ============================================================
-- USAGE EXAMPLES (frontend / Supabase JS client)
-- ============================================================
--
-- 1. SALES REPORT — monthly, June 2025, completed only
-- const { data } = await supabase.rpc('get_sales_report', {
--   p_interval: 'monthly',
--   p_date_from: '2025-06-01',
--   p_date_to: '2025-06-30',
--   p_status: 'completed',
--   p_page: 1,
--   p_page_size: 20
-- });
--
-- 2. AGENT REPORT — all agents, Q2 2025
-- const { data } = await supabase.rpc('get_agent_report', {
--   p_interval: 'monthly',
--   p_date_from: '2025-04-01',
--   p_date_to: '2025-06-30',
--   p_page: 1,
--   p_page_size: 20
-- });
--
-- 3. PRODUCT REPORT — Kitchen category only
-- const { data } = await supabase.rpc('get_product_report', {
--   p_interval: 'monthly',
--   p_date_from: '2025-01-01',
--   p_date_to: '2025-06-30',
--   p_category_id: '<category_uuid>',
--   p_page: 1,
--   p_page_size: 20
-- });
--
-- 4. MEMBERSHIP REPORT — active gold members
-- const { data } = await supabase.rpc('get_membership_report', {
--   p_membership_type: 'gold_prepay',
--   p_membership_status: 'active',
--   p_page: 1,
--   p_page_size: 20
-- });
--
-- 5. POINTS LEDGER — redeemed transactions only
-- const { data } = await supabase.rpc('get_points_report', {
--   p_transaction_type: 'redeemed_for_purchase',
--   p_date_from: '2025-01-01',
--   p_date_to: '2025-06-30',
--   p_page: 1,
--   p_page_size: 20
-- });
--
-- Response shape (all RPCs):
-- {
--   data: [...rows],
--   summary: { ...totals },
--   pagination: { total, page, page_size, total_pages }
-- }
-- ============================================================
