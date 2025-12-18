-- =========================================================
-- GZ WHOLESALE CLUB – BACKEND MIGRATION
-- Date: 2025-12-15
-- =========================================================

-- =========================================================
-- 1. ENUMS
-- =========================================================

CREATE TYPE user_role AS ENUM ('customer', 'agent', 'admin');

CREATE TYPE membership_type AS ENUM (
  'none',
  'regular',
  'silver_prepay',
  'gold_prepay'
);

CREATE TYPE membership_status AS ENUM (
  'pending_payment',
  'active',
  'expired',
  'cancelled'
);

CREATE TYPE payment_status AS ENUM (
  'initiated',
  'success',
  'failed',
  'refunded'
);


CREATE TYPE language_type AS ENUM ('en', 'fr');

CREATE TYPE order_status AS ENUM (
  'pending',
  'confirmed_by_agent',
  'completed',
  'cancelled'
);

CREATE TYPE payment_method AS ENUM (
  'points',
  'cash_at_pickup',
  'card'
);

CREATE TYPE prepay_plan_type AS ENUM ('silver', 'gold');

CREATE TYPE prepay_status AS ENUM (
  'active',
  'cancelled',
  'completed'
);

CREATE TYPE point_transaction_type AS ENUM (
  'purchase_earned',
  'weekly_bonus',
  'referral_bonus',
  'redeemed_for_purchase',
  'refund'
);

CREATE TYPE referral_status AS ENUM (
  'pending',
  'completed'
);

-- =========================================================
-- 2. CORE TABLES
-- =========================================================

-- Pickup Locations
CREATE TABLE pickup_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  is_deleted BOOLEAN DEFAULT FALSE,
  agent_user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);



CREATE SEQUENCE IF NOT EXISTS public.membership_id_seq
START 10001;


-- Profiles (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  -- ✅ Auto-generated membership ID
  membership_id TEXT UNIQUE NOT NULL
    DEFAULT LPAD(nextval('public.membership_id_seq')::TEXT, 5, '0'),
  membership_type membership_type DEFAULT 'none',
  membership_status membership_status DEFAULT 'pending_payment',
  total_points INTEGER DEFAULT 0,
  preferred_language language_type DEFAULT 'en',
  role user_role DEFAULT 'customer',
  assigned_location_id UUID REFERENCES pickup_locations(id),
  membership_start_date DATE,
  membership_end_date DATE,
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    role,
    membership_type,
    membership_status,
    total_points
  )
  VALUES (
    NEW.id,
    'customer',
    'none',
    'pending_payment',
    0
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

ALTER FUNCTION public.handle_new_user() OWNER TO postgres;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();


CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

ALTER FUNCTION public.is_admin() OWNER TO postgres;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

COMMENT ON FUNCTION public.is_admin()
IS 'Returns true if the current authenticated user has admin role.';


CREATE OR REPLACE FUNCTION public.activate_regular_membership(
  p_user_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ✅ Only customers can activate membership
  IF NOT EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = p_user_id
      AND role = 'customer'
  ) THEN
    RAISE EXCEPTION 'Only customers can activate membership';
  END IF;

  -- ✅ Idempotent: do nothing if already active
  IF EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = p_user_id
      AND membership_status = 'active'
  ) THEN
    RETURN;
  END IF;

  -- ✅ Activate regular membership
  UPDATE profiles
  SET
    membership_type = 'regular',
    membership_status = 'active',
    membership_start_date = CURRENT_DATE,
    membership_end_date = CURRENT_DATE + INTERVAL '12 months'
  WHERE id = p_user_id;
END;
$$;

ALTER FUNCTION public.activate_regular_membership(UUID)
OWNER TO postgres;

GRANT EXECUTE ON FUNCTION public.activate_regular_membership(UUID)
TO service_role;





-- This function is used to promote a user to an agent role
-- It should only be called by service_role
CREATE OR REPLACE FUNCTION public.promote_user_to_agent(
  p_user_id UUID,
  p_location_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ⚠️ ADMIN CHECK REMOVED FOR TESTING PURPOSES
  -- DO NOT USE THIS VERSION IN PRODUCTION

  -- Validate pickup location
  IF NOT EXISTS (
    SELECT 1
    FROM pickup_locations
    WHERE id = p_location_id
  ) THEN
    RAISE EXCEPTION 'Invalid pickup location';
  END IF;

  -- Promote user to agent
  UPDATE profiles
  SET
    role = 'agent',
    assigned_location_id = p_location_id
  WHERE id = p_user_id;

  -- Ensure user exists
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;
END;
$$;

-- only service role can execute this function 
GRANT EXECUTE ON FUNCTION public.promote_user_to_agent(UUID, UUID)
TO service_role;





-- Categories
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id INTEGER REFERENCES categories(id),
  image_url TEXT,
  name_en TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  brand TEXT,
  price NUMERIC(10,2) NOT NULL,
  points_earned INTEGER DEFAULT 0,
  stock_quantity INTEGER DEFAULT 0,
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read products"
ON products
FOR SELECT
USING (is_deleted = false);

CREATE POLICY "Admin can read all products"
ON products
FOR SELECT
USING (is_admin());

CREATE POLICY "Admin can update all products"
ON products
FOR UPDATE
USING (is_admin());

CREATE POLICY "Admin can insert new products"
ON products
FOR INSERT
WITH CHECK (is_admin());




CREATE POLICY "Public read categories"
ON categories
FOR SELECT
USING (is_deleted = false);

CREATE POLICY "Admin can read all categories"
ON categories
FOR SELECT
USING (is_admin());

CREATE POLICY "Admin can update all categories"
ON categories
FOR UPDATE
USING (is_admin());

CREATE POLICY "Admin can insert new categories"
ON categories
FOR INSERT
WITH CHECK (is_admin());



-- Orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  pickup_location_id UUID REFERENCES pickup_locations(id),
  status order_status DEFAULT 'pending',
  payment_method payment_method,
  total_amount NUMERIC(10,2),
  total_points_redeemed INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE orders REPLICA IDENTITY FULL;

-- Order Items
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price_at_purchase NUMERIC(10,2),
  removed_by_agent BOOLEAN DEFAULT FALSE, -- Whether this item was removed by an agent
  removal_reason TEXT, -- Reason for removal (optional)
  points_earned_at_purchase INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Customer sees items of their orders
CREATE POLICY "Customers read own order items"
ON order_items
FOR SELECT
USING (
  order_id IN (
    SELECT id FROM orders WHERE user_id = auth.uid()
  )
);

-- Agent can update items for their pickup location
CREATE POLICY "Agents can update order items"
ON order_items
FOR UPDATE
USING (
  order_id IN (
    SELECT o.id
    FROM orders o
    JOIN profiles p ON p.id = auth.uid()
    WHERE o.pickup_location_id = p.assigned_location_id
  )
);

CREATE POLICY "Agents can view order items"
ON order_items
FOR SELECT
USING (
  order_id IN (
    SELECT o.id
    FROM orders o
    JOIN profiles p ON p.id = auth.uid()
    WHERE o.pickup_location_id = p.assigned_location_id
  )
);

CREATE POLICY "Admin can read all order_items"
ON order_items
FOR SELECT
USING (is_admin());


-- Cart
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  UNIQUE (user_id, product_id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Prepay Plans
CREATE TABLE prepay_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  plan_type prepay_plan_type,
  weekly_deposit_amount NUMERIC(10,2),
  start_date DATE,
  next_deposit_date DATE,
  status prepay_status DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Point Ledger
CREATE TABLE point_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  amount INTEGER NOT NULL,
  transaction_type point_transaction_type,
  related_order_id UUID REFERENCES orders(id),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Referrals
CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID REFERENCES profiles(id),
  referee_id UUID REFERENCES profiles(id),
  status referral_status DEFAULT 'pending',
  bonus_points_awarded INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (referrer_id, referee_id)
);

ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own referrals"
ON referrals
FOR SELECT
USING (
  referrer_id = auth.uid()
  OR referee_id = auth.uid()
);

CREATE POLICY "Admin can read all referrals"
ON referrals
FOR SELECT
USING (is_admin());

CREATE POLICY "Admin can update all referrals"
ON referrals
FOR UPDATE
USING (is_admin());


-- membership payments
CREATE TABLE membership_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  amount NUMERIC(10,2) NOT NULL DEFAULT 50.00,
  currency TEXT DEFAULT 'USD',
  payment_provider TEXT, -- stripe, razorpay, manual
  provider_payment_id TEXT,
  status payment_status DEFAULT 'initiated',
  auto_renew BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);



CREATE TYPE notification_event AS ENUM (
  'new_order_for_agent',
  'order_confirmed',
  'pickup_ready',
  'order_completed',
  'points_earned',
  'weekly_prepay_points',
  'prepay_joined',
  'prepay_cancelled',
  'prepay_end_options'
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  event notification_event NOT NULL,
  message TEXT NOT NULL,
  order_id UUID REFERENCES orders(id),
  prepay_plan_id UUID REFERENCES prepay_plans(id),
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);




CREATE OR REPLACE FUNCTION create_notification(
  p_user_id UUID,
  p_event notification_event,
  p_message TEXT,
  p_order_id UUID DEFAULT NULL,
  p_prepay_plan_id UUID DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO notifications (
    user_id,
    event,
    message,
    order_id,
    prepay_plan_id
  )
  VALUES (
    p_user_id,
    p_event,
    p_message,
    p_order_id,
    p_prepay_plan_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION create_notification(
  UUID,
  notification_event,
  TEXT,
  UUID,
  UUID
) TO service_role;



CREATE OR REPLACE FUNCTION orders_notification_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN

  -- Order confirmed → customer
  IF TG_OP = 'UPDATE'
     AND NEW.status = 'confirmed_by_agent'
     AND OLD.status IS DISTINCT FROM NEW.status THEN

    PERFORM create_notification(
      NEW.user_id,
      'order_confirmed',
      'Your order has been confirmed by the pickup location.',
      NEW.id,
      NULL
    );
  END IF;

  -- Order completed → customer
  IF TG_OP = 'UPDATE'
     AND NEW.status = 'completed'
     AND OLD.status IS DISTINCT FROM NEW.status THEN

    PERFORM create_notification(
      NEW.user_id,
      'order_completed',
      'Your order has been completed.',
      NEW.id,
      NULL
    );
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_orders_notifications
AFTER UPDATE OF status ON orders
FOR EACH ROW
WHEN (NEW.status IN ('confirmed_by_agent', 'completed'))
EXECUTE FUNCTION orders_notification_trigger();

CREATE OR REPLACE FUNCTION prepay_notifications_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Prepay joined
  IF TG_OP = 'INSERT' THEN
    PERFORM create_notification(
      NEW.user_id,
      'prepay_joined',
      'You have successfully joined the prepay plan.',
      NULL,
      NEW.id
    );
  END IF;

  -- Prepay cancelled
  IF TG_OP = 'UPDATE'
     AND NEW.status = 'cancelled'
     AND OLD.status IS DISTINCT FROM NEW.status THEN

    PERFORM create_notification(
      NEW.user_id,
      'prepay_cancelled',
      'Your prepay plan has been cancelled.',
      NULL,
      NEW.id
    );
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prepay_notifications
AFTER INSERT OR UPDATE ON prepay_plans
FOR EACH ROW
EXECUTE FUNCTION prepay_notifications_trigger();





-- Prepay Payments
CREATE TABLE prepay_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prepay_plan_id UUID REFERENCES prepay_plans(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  payment_provider TEXT, -- bank_autodeposit, stripe, manual
  provider_reference TEXT,
  deposit_date DATE NOT NULL,
  processed BOOLEAN DEFAULT false,
  status payment_status DEFAULT 'initiated',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);




-- =========================================================
-- 3. INDEXES
-- =========================================================

CREATE INDEX idx_orders_location ON orders(pickup_location_id);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_points_user ON point_transactions(user_id);
CREATE INDEX idx_prepay_active ON prepay_plans(status);

-- =========================================================
-- 4. ROW LEVEL SECURITY
-- =========================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE point_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE prepay_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE pickup_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE prepay_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership_payments ENABLE ROW LEVEL SECURITY;
-- Agent can view ONLY their assigned pickup location
CREATE POLICY "Agents view own pickup location"
ON pickup_locations
FOR SELECT
USING (
  id = (
    SELECT assigned_location_id
    FROM profiles
    WHERE id = auth.uid()
      AND role = 'agent'
  )
  AND is_deleted = false
);


CREATE POLICY "Customers read own membership payments"
ON membership_payments
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Admin can read all membership payments"
ON membership_payments
FOR SELECT
USING (is_admin());



CREATE POLICY "Users read own notifications"
ON notifications
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users update own notifications"
ON notifications
FOR UPDATE
USING (user_id = auth.uid());

CREATE POLICY "Admin can read all notifications"
ON notifications
FOR SELECT
USING (is_admin());

CREATE POLICY "Admin can update all notifications"
ON notifications
FOR UPDATE
USING (is_admin());

CREATE POLICY "Admin can insert new notifications"
ON notifications
FOR INSERT
WITH CHECK (is_admin());

CREATE POLICY "Customers read own prepay payments"
ON prepay_payments
FOR SELECT
USING (
  prepay_plan_id IN (
    SELECT id FROM prepay_plans WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Admins view all prepay payments"
ON prepay_payments
FOR SELECT
USING (
  is_admin()
);


CREATE POLICY "Public read pickup locations"
ON pickup_locations
FOR SELECT
USING (is_deleted = false);

CREATE POLICY "Admin can update all pickup locations"
ON pickup_locations
FOR UPDATE
USING (is_admin());

CREATE POLICY "Admin can insert new pickup locations"
ON pickup_locations
FOR INSERT
WITH CHECK (is_admin()); 

CREATE POLICY "Admin can view all pickup locations"
ON pickup_locations
FOR SELECT
USING (is_admin());

CREATE POLICY "Customers view own prepay plans"
ON prepay_plans
FOR SELECT
USING (
  user_id = auth.uid()
);

CREATE POLICY "Admins view all prepay plans"
ON prepay_plans
FOR SELECT
USING (
 is_admin()
);


-- Customers
CREATE POLICY "Customers read own profile"
ON profiles FOR SELECT
USING (id = auth.uid());

CREATE POLICY "Admins read all profiles"
ON profiles
FOR SELECT
USING (is_admin());
 
 CREATE POLICY "Admins update all profiles"
ON profiles
FOR UPDATE
USING (is_admin());


CREATE POLICY "Customers read own orders"
ON orders FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Customers manage cart"
ON cart_items FOR ALL
USING (user_id = auth.uid());

CREATE POLICY "Members can create orders"
ON orders
FOR INSERT
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = auth.uid()
      AND membership_status = 'active'
  )
);


-- Agents
-- Agent can READ orders for their assigned pickup location
CREATE POLICY "Agents read own location orders"
ON orders
FOR SELECT
USING (
  pickup_location_id = (
    SELECT assigned_location_id
    FROM profiles
    WHERE id = auth.uid()
      AND role = 'agent'
  )
);

CREATE POLICY "Agents update own location orders"
ON orders
FOR UPDATE
USING (
  pickup_location_id = (
    SELECT assigned_location_id
    FROM profiles
    WHERE id = auth.uid()
      AND role = 'agent'
  )
);

--admin can read update all orders
CREATE POLICY "Admin can read  all orders"
ON orders
FOR SELECT
USING (is_admin());

CREATE POLICY "Admin can update all orders"
ON orders
FOR UPDATE
USING (is_admin());


-- =========================================================
-- 5. STORED FUNCTIONS
-- =========================================================

-- Atomic point handling
CREATE OR REPLACE FUNCTION add_points(
  p_user_id UUID,
  p_amount INTEGER,
  p_type point_transaction_type,
  p_order_id UUID,
  p_description TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE profiles
  SET total_points = total_points + p_amount
  WHERE id = p_user_id;

  INSERT INTO point_transactions (
    user_id,
    amount,
    transaction_type,
    related_order_id,
    description
  )
  VALUES (
    p_user_id,
    p_amount,
    p_type,
    p_order_id,
    p_description
  );
END;
$$;

-- Weekly prepay bonus processor
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE OR REPLACE FUNCTION process_weekly_prepay_bonus()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r RECORD;
  base_points INTEGER;
  total_points INTEGER;
BEGIN
  FOR r IN
    SELECT
      pp.id,
      pp.prepay_plan_id,
      pp.amount,
      pp.deposit_date,
      p.user_id
    FROM prepay_payments pp
    JOIN prepay_plans p ON p.id = pp.prepay_plan_id
    WHERE pp.processed = false
      AND pp.status = 'success'
      AND pp.deposit_date <= CURRENT_DATE - INTERVAL '4 days'
      AND p.status = 'active'
  LOOP
    -- Base points: $1 = 100 points
    base_points := (r.amount * 100);

    -- Add 10% bonus
    total_points := base_points + (base_points * 0.10);

    -- Credit points
    PERFORM add_points(
      r.user_id,
      total_points,
      'weekly_bonus',
      NULL,
      'Weekly prepay deposit bonus'
    );

    -- Mark deposit as processed (IMPORTANT)
    UPDATE prepay_payments
    SET processed = true,
        updated_at = now()
    WHERE id = r.id;
  END LOOP;
END;
$$;

SELECT cron.schedule(
  'weekly-prepay-bonus',
  '0 0 * * 5',
  $$SELECT process_weekly_prepay_bonus();$$
);


-- =========================================================
-- 6. TRIGGERS
-- =========================================================

-- Referral bonus trigger
CREATE OR REPLACE FUNCTION referral_bonus_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    PERFORM add_points(
      NEW.referrer_id,
      NEW.bonus_points_awarded,
      'referral_bonus',
      NULL,
      'Referral bonus awarded'
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_referral_bonus
AFTER UPDATE ON referrals
FOR EACH ROW
EXECUTE FUNCTION referral_bonus_trigger();

-- Order completion → earn points
CREATE OR REPLACE FUNCTION order_points_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  earned INTEGER;
BEGIN
  SELECT COALESCE(SUM(points_earned_at_purchase * quantity), 0)
  INTO earned
  FROM order_items
  WHERE order_id = NEW.id;

  PERFORM add_points(
    NEW.user_id,
    earned,
    'purchase_earned',
    NEW.id,
    'Points earned from completed order'
  );

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_order_points
AFTER UPDATE OF status ON orders
FOR EACH ROW
WHEN (NEW.status = 'completed' AND OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION order_points_trigger();


