-- Add referee_bonus_points to referral_config
ALTER TABLE "public"."referral_config" ADD COLUMN IF NOT EXISTS "referee_bonus_points" integer DEFAULT 200;

-- Update existing config
UPDATE "public"."referral_config" 
SET referral_bonus_points = 500, referee_bonus_points = 200
WHERE id = 1;

-- Add referee_bonus_points_awarded to referrals table
ALTER TABLE "public"."referrals" ADD COLUMN IF NOT EXISTS "referee_bonus_points_awarded" integer DEFAULT 200;

-- Ensure referrer bonus also has a sensible default if we ever change it
ALTER TABLE "public"."referrals" ALTER COLUMN "bonus_points_awarded" SET DEFAULT 500;

-- Update referral_bonus_trigger to award points to both referrer and referee
CREATE OR REPLACE FUNCTION "public"."referral_bonus_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'auth'
    AS $$
BEGIN
  -- Only award points when the referral status flips to 'completed'
  IF NEW.status = 'completed' AND OLD.status = 'pending' THEN
    -- 1. Award points to the Referrer
    IF NEW.bonus_points_awarded > 0 THEN
      PERFORM public.add_points(
        NEW.referrer_id,
        NEW.bonus_points_awarded,
        'referral_bonus',
        NULL,
        'Referral bonus awarded for inviting a friend'
      );
    END IF;

    -- 2. Award points to the Referee (New User)
    IF NEW.referee_bonus_points_awarded > 0 THEN
      PERFORM public.add_points(
        NEW.referee_id,
        NEW.referee_bonus_points_awarded,
        'referral_bonus',
        NULL,
        'Referral bonus awarded for using a referral code'
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Update register_customer_v2 to handle new referee bonus
CREATE OR REPLACE FUNCTION "public"."register_customer_v2"("p_first_name" "text", "p_last_name" "text", "p_gender" "public"."gender_type", "p_email" "text", "p_nationality" "text", "p_state" "text", "p_city" "text", "p_address" "text", "p_postal_code" "text", "p_location_id" "uuid", "p_referral_code" "text" DEFAULT NULL::"text", "p_coupon_code" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $_$DECLARE
    v_user_id uuid := auth.uid();
    v_referrer_id uuid;
    v_registration_fee numeric;
    v_promo_successful boolean := false;
    v_start_date date := (now() AT TIME ZONE 'utc')::date;
    v_end_date date := (now() AT TIME ZONE 'utc' + INTERVAL '12 months')::date;
    v_result jsonb;
    v_referral_bonus integer;
    v_referee_bonus integer;
BEGIN
    -- 1. Security Check
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- 2. Form Validation Block
    IF trim(p_first_name) = '' OR trim(p_last_name) = '' THEN
        RAISE EXCEPTION 'First and last name are required.';
    END IF;

    IF p_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'Invalid email format.';
    END IF;

    IF length(trim(p_postal_code)) < 3 THEN
        RAISE EXCEPTION 'Postal code is too short.';
    END IF;

    IF trim(p_address) = '' THEN
        RAISE EXCEPTION 'Street address is required.';
    END IF;

    -- 3. Atomic Coupon Validation
    IF p_coupon_code IS NOT NULL AND p_coupon_code <> '' THEN
        UPDATE public.membership_coupon
        SET promo_current_usage = promo_current_usage + 1,
            updated_at = now()
        WHERE id = 1 
          AND promo_code = p_coupon_code 
          AND promo_is_active = true 
          AND promo_current_usage < promo_max_usage
        RETURNING true INTO v_promo_successful;

        IF v_promo_successful IS NOT TRUE THEN
            RAISE EXCEPTION 'Invalid coupon code or promotion limit reached.'
            USING 
                DETAIL = 'COUPON_INVALID',
                HINT = 'Please check the code or leave it blank to pay full price.',
                ERRCODE = 'P0001';
        END IF;
    END IF;

    -- 4. Get Fee from Global Membership Config
    SELECT membership_fee INTO v_registration_fee
    FROM membership_config
    WHERE id = 1;

    IF v_registration_fee IS NULL THEN
        RAISE EXCEPTION 'Membership configuration not found';
    END IF;

    -- 5. Upsert Profile
    INSERT INTO public.profiles (
        id, full_name, first_name, last_name, gender, email, 
        nationality, state, city, address, postal_code, 
        default_pickup_location_id,
        is_registered,
        membership_type,
        membership_status,
        membership_start_date,
        membership_end_date,
        updated_at
    )
    VALUES (
        v_user_id,trim(p_first_name) || ' ' || trim(p_last_name), p_first_name, p_last_name, p_gender, p_email, 
        p_nationality, p_state, p_city, p_address, p_postal_code,
        p_location_id,
        true,
        CASE WHEN v_promo_successful THEN 'regular'::public.membership_type ELSE 'none'::public.membership_type END,
        CASE WHEN v_promo_successful THEN 'active'::public.membership_status ELSE 'pending_payment'::public.membership_status END,
        CASE WHEN v_promo_successful THEN v_start_date ELSE NULL END,
        CASE WHEN v_promo_successful THEN v_end_date ELSE NULL END,
        now()
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        gender = EXCLUDED.gender,
        email = EXCLUDED.email,
        nationality = EXCLUDED.nationality,
        state = EXCLUDED.state,
        city = EXCLUDED.city,
        address = EXCLUDED.address,
        postal_code = EXCLUDED.postal_code,
        default_pickup_location_id = EXCLUDED.default_pickup_location_id,
        is_registered = EXCLUDED.is_registered, 
        membership_type = EXCLUDED.membership_type,
        membership_status = EXCLUDED.membership_status,
        membership_start_date = EXCLUDED.membership_start_date,
        membership_end_date = EXCLUDED.membership_end_date,
        updated_at = now();

    -- 6. Membership Payments Ledger
    IF v_promo_successful THEN
        INSERT INTO public.membership_payments (
            user_id, amount, status, 
            payment_source, membership_from, membership_to, updated_at
        )
        VALUES (
            v_user_id, 0.00, 'success', 
            'coupon', v_start_date, v_end_date, now()
        );
    ELSE
        IF NOT EXISTS (SELECT 1 FROM public.membership_payments WHERE user_id = v_user_id) THEN
            INSERT INTO public.membership_payments (
                user_id, amount, status, 
                payment_source
            )
            VALUES (
                v_user_id, v_registration_fee, 'initiated', 
                'stripe'
            );
        END IF;
    END IF;

    -- 7. Referral Logic
    IF p_referral_code IS NOT NULL AND p_referral_code <> '' THEN
        SELECT id INTO v_referrer_id 
        FROM profiles 
        WHERE referral_code = p_referral_code AND id <> v_user_id;

        IF v_referrer_id IS NOT NULL THEN
            -- Fetch bonus points from config (both referrer and referee)
            SELECT referral_bonus_points, referee_bonus_points 
            INTO v_referral_bonus, v_referee_bonus
            FROM public.referral_config 
            WHERE id = 1;

            INSERT INTO public.referrals (referrer_id, referee_id, status, bonus_points_awarded, referee_bonus_points_awarded)
            VALUES (v_referrer_id, v_user_id, 'pending', COALESCE(v_referral_bonus, 500), COALESCE(v_referee_bonus, 200))
            ON CONFLICT (referrer_id, referee_id) DO NOTHING;
        END IF;
    END IF;

    -- 8. Response
    SELECT jsonb_build_object(
        'status', 'success',
        'promo_applied', v_promo_successful,
        'message', CASE 
            WHEN v_promo_successful THEN 'Free membership activated!' 
            ELSE 'User registered. Please proceed to payment.' 
        END,
        'registration_fee', CASE WHEN v_promo_successful THEN 0 ELSE v_registration_fee END
    ) INTO v_result;

    RETURN v_result;
END;$_$;

-- Function to check if a membership coupon is valid and return a hint
CREATE OR REPLACE FUNCTION "public"."apply_coupon"("p_coupon_code" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
    v_coupon record;
    v_user_id uuid := auth.uid();
BEGIN
    -- 0. Security Check
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- 1. Fetch coupon details
    SELECT * INTO v_coupon
    FROM public.membership_coupon
    WHERE id = 1;

    -- 2. Validation logic
    IF v_coupon.promo_code IS DISTINCT FROM p_coupon_code THEN
        RETURN jsonb_build_object(
            'is_valid', false,
            'message', 'Invalid coupon code.'
        );
    END IF;

    IF NOT v_coupon.promo_is_active THEN
        RETURN jsonb_build_object(
            'is_valid', false,
            'message', 'This coupon is no longer active.'
        );
    END IF;

    IF v_coupon.promo_current_usage >= v_coupon.promo_max_usage THEN
        RETURN jsonb_build_object(
            'is_valid', false,
            'message', 'Coupon usage limit has been reached.'
        );
    END IF;

    -- 3. Success
    RETURN jsonb_build_object(
        'is_valid', true,
        'message', 'Coupon is valid!'
    );
END;
$$;
