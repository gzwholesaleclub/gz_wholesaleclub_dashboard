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












BEGIN;

-- =========================================================
-- 1. CATEGORIES (INITIAL DATA)
-- =========================================================

insert into public.categories (name_en, name_fr)
values
  ('Groceries', 'Épicerie'),
  ('Beverages', 'Boissons'),
  ('Household Essentials', 'Articles ménagers'),
  ('Personal Care', 'Soins personnels'),
  ('Snacks', 'Collations');

insert into public.brands (
  name_en,
  name_fr,
  image,
  is_active,
  is_deleted
)
values
  ('India Gate', 'India Gate', null, true, false),
  ('Aashirvaad', 'Aashirvaad', null, true, false),
  ('Coca-Cola', 'Coca-Cola', null, true, false),
  ('Tropicana', 'Tropicana', null, true, false),
  ('Vim', 'Vim', null, true, false),
  ('Lizol', 'Lizol', null, true, false),
  ('Head & Shoulders', 'Head & Shoulders', null, true, false),
  ('Dove', 'Dove', null, true, false),
  ('Lays', 'Lay’s', null, true, false),
  ('Britannia', 'Britannia', null, true, false);



-- =========================================================
-- 2. PRODUCTS (LINKED VIA CATEGORY NAME)
-- =========================================================

-- =====================
-- Groceries
-- =====================

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/rice.avif',
  'Basmati Rice 5kg',
  'Riz Basmati 5kg',
  'India Gate',
  28.50,
  10,
  100
from public.categories c
where c.name_en = 'Groceries';

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/flour.avif',
  'Wheat Flour 10kg',
  'Farine de blé 10kg',
  'Aashirvaad',
  12.00,
  5,
  80
from public.categories c
where c.name_en = 'Groceries';

-- =====================
-- Beverages
-- =====================

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/cola.avif',
  'Cola Soft Drink 2L',
  'Boisson Cola 2L',
  'Coca-Cola',
  2.50,
  1,
  200
from public.categories c
where c.name_en = 'Beverages';

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/juice.avif',
  'Orange Juice 1L',
  'Jus d’orange 1L',
  'Tropicana',
  3.20,
  2,
  150
from public.categories c
where c.name_en = 'Beverages';

-- =====================
-- Household Essentials
-- =====================

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/dishwash.avif',
  'Dishwash Liquid 500ml',
  'Liquide vaisselle 500ml',
  'Vim',
  1.80,
  1,
  120
from public.categories c
where c.name_en = 'Household Essentials';

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/floorcleaner.avif',
  'Floor Cleaner 1L',
  'Nettoyant sol 1L',
  'Lizol',
  2.90,
  2,
  90
from public.categories c
where c.name_en = 'Household Essentials';

-- =====================
-- Personal Care
-- =====================

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/shampoo.avif',
  'Anti-Dandruff Shampoo',
  'Shampooing antipelliculaire',
  'Head & Shoulders',
  4.50,
  3,
  70
from public.categories c
where c.name_en = 'Personal Care';

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/soap.avif',
  'Bath Soap Pack of 4',
  'Savon de bain (lot de 4)',
  'Dove',
  3.00,
  2,
  110
from public.categories c
where c.name_en = 'Personal Care';

-- =====================
-- Snacks
-- =====================

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/chips.avif',
  'Potato Chips 150g',
  'Chips de pommes de terre 150g',
  'Lays',
  1.50,
  1,
  300
from public.categories c
where c.name_en = 'Snacks';

insert into public.products (
  id,
  category_id,
  image_url,
  name_en,
  name_fr,
  brand,
  price,
  points_earned,
  stock_quantity
)
select
  gen_random_uuid(),
  c.id,
  'https://zudduouleeuqsoawbzmv.supabase.co/storage/v1/object/public/images/product/biscut.avif',
  'Butter Biscuits 200g',
  'Biscuits au beurre 200g',
  'Britannia',
  1.20,
  1,
  250
from public.categories c
where c.name_en = 'Snacks';



  
COMMIT;


BEGIN;

insert into public.pickup_locations (
  name,
  address,
  is_deleted
)
values
  (
    'Downtown Branch',
    '12 Market Road, Downtown',
    false
  ),
  (
    'Airport Branch',
    'Terminal 2, Airport Road',
    false
  ),
  (
    'City Center Branch',
    '45 Central Avenue, City Center',
    false
  ),
  (
    'North Zone Branch',
    '88 North Street, North Zone',
    false
  );

COMMIT;
