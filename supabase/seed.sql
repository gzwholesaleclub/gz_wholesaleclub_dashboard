insert into storage.buckets (id, name, public)
select 'images', 'images', true
where not exists (
  select 1 from storage.buckets where id = 'images'
);

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

CREATE POLICY "Admins can upload images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'images' 
    AND is_admin()
  );

-- Allow admins to view files in images bucket
CREATE POLICY "Admins can view images"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'images' 
    AND is_admin()
  );

-- Allow admins to update files in images bucket
CREATE POLICY "Admins can update images"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'images' 
    AND is_admin()
  )
  WITH CHECK (
    bucket_id = 'images' 
    AND is_admin()
  );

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


-- ============================================
-- Seed Categories (UUID)
-- ============================================

insert into public.categories (name_en, name_fr)
values
  ('Groceries', 'Épicerie'),
  ('Beverages', 'Boissons'),
  ('Household Essentials', 'Articles ménagers'),
  ('Personal Care', 'Soins personnels'),
  ( 'Snacks', 'Collations')
on conflict (id) do nothing;



-- ============================================
-- Seed Products (UUID category_id)
-- ============================================

-- insert into public.products (
--   id,
--   category_id,
--   image_url,
--   name_en,
--   name_fr,
--   brand,
--   price,
--   points_earned,
--   stock_quantity
-- )
-- values
--   -- Groceries
--   (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'http://127.0.0.1:54321/storage/v1/object/public/images/rice.avif', 'Basmati Rice 5kg', 'Riz Basmati 5kg', 'India Gate', 28.50, 10, 100),
--   (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'http://127.0.0.1:54321/storage/v1/object/public/images/flour.avif', 'Wheat Flour 10kg', 'Farine de blé 10kg', 'Aashirvaad', 12.00, 5, 80),

--   -- Beverages
--   (gen_random_uuid(), '22222222-2222-2222-2222-222222222222', 'http://127.0.0.1:54321/storage/v1/object/public/images/cola.avif', 'Cola Soft Drink 2L', 'Boisson Cola 2L', 'Coca-Cola', 2.50, 1, 200),
--   (gen_random_uuid(), '22222222-2222-2222-2222-222222222222', 'http://127.0.0.1:54321/storage/v1/object/public/images/juice.avif', 'Orange Juice 1L', 'Jus d’orange 1L', 'Tropicana', 3.20, 2, 150),

--   -- Household Essentials
--   (gen_random_uuid(), '33333333-3333-3333-3333-333333333333', 'http://127.0.0.1:54321/storage/v1/object/public/images/dishwash.avif', 'Dishwash Liquid 500ml', 'Liquide vaisselle 500ml', 'Vim', 1.80, 1, 120),
--   (gen_random_uuid(), '33333333-3333-3333-3333-333333333333', 'http://127.0.0.1:54321/storage/v1/object/public/images/floorcleaner.avif', 'Floor Cleaner 1L', 'Nettoyant sol 1L', 'Lizol', 2.90, 2, 90),

--   -- Personal Care
--   (gen_random_uuid(), '44444444-4444-4444-4444-444444444444', 'http://127.0.0.1:54321/storage/v1/object/public/images/shampoo.avif', 'Anti-Dandruff Shampoo', 'Shampooing antipelliculaire', 'Head & Shoulders', 4.50, 3, 70),
--   (gen_random_uuid(), '44444444-4444-4444-4444-444444444444', 'http://127.0.0.1:54321/storage/v1/object/public/images/soap.avif', 'Bath Soap Pack of 4', 'Savon de bain (lot de 4)', 'Dove', 3.00, 2, 110),

--   -- Snacks
--   (gen_random_uuid(), '55555555-5555-5555-5555-555555555555', 'http://127.0.0.1:54321/storage/v1/object/public/images/chips.avif', 'Potato Chips 150g', 'Chips de pommes de terre 150g', 'Lays', 1.50, 1, 300),
--   (gen_random_uuid(), '55555555-5555-5555-5555-555555555555', 'http://127.0.0.1:54321/storage/v1/object/public/images/biscut.avif', 'Butter Biscuits 200g', 'Biscuits au beurre 200g', 'Britannia', 1.20, 1, 250);
