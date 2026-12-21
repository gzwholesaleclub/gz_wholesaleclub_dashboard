-- Lets an admin complete a customer's registration from the dashboard.
-- Unlike register_customer_v2, it never changes membership status, type or dates,
-- and it keeps a name that is already saved.
CREATE OR REPLACE FUNCTION "public"."admin_complete_registration"(
    "p_user_id" "uuid",
    "p_email" "text",
    "p_nationality" "text",
    "p_state" "text",
    "p_city" "text",
    "p_address" "text",
    "p_postal_code" "text",
    "p_location_id" "uuid",
    "p_first_name" "text" DEFAULT NULL,
    "p_last_name" "text" DEFAULT NULL,
    "p_referral_code" "text" DEFAULT NULL
) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $_$
DECLARE
    v_profile public.profiles%ROWTYPE;
    v_has_name boolean;
    v_fee numeric;
    v_referrer_id uuid;
    v_referral_bonus integer;
    v_referee_bonus integer;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can complete a registration.';
    END IF;

    SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
    IF v_profile.id IS NULL OR v_profile.role IS DISTINCT FROM 'customer' OR v_profile.is_deleted THEN
        RAISE EXCEPTION 'Customer not found.';
    END IF;

    IF v_profile.is_registered THEN
        RAISE EXCEPTION 'Customer is already registered.';
    END IF;

    v_has_name := COALESCE(trim(v_profile.full_name), '') <> '';

    IF NOT v_has_name AND (COALESCE(trim(p_first_name), '') = '' OR COALESCE(trim(p_last_name), '') = '') THEN
        RAISE EXCEPTION 'First and last name are required.';
    END IF;

    IF COALESCE(trim(p_email), '') !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'Invalid email format.';
    END IF;

    IF COALESCE(trim(p_nationality), '') = '' OR COALESCE(trim(p_state), '') = ''
       OR COALESCE(trim(p_city), '') = '' OR COALESCE(trim(p_address), '') = '' THEN
        RAISE EXCEPTION 'Country, state, city and address are required.';
    END IF;

    IF length(COALESCE(trim(p_postal_code), '')) < 5 THEN
        RAISE EXCEPTION 'Postal code is too short.';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.pickup_locations
        WHERE id = p_location_id AND is_active = true AND is_deleted = false
    ) THEN
        RAISE EXCEPTION 'Invalid or inactive pickup location selected.';
    END IF;

    IF COALESCE(trim(p_referral_code), '') <> '' THEN
        SELECT id INTO v_referrer_id
        FROM public.profiles
        WHERE referral_code = trim(p_referral_code) AND id <> p_user_id;

        IF v_referrer_id IS NULL THEN
            RAISE EXCEPTION 'The referral code entered is invalid or does not exist.';
        END IF;
    END IF;

    UPDATE public.profiles
    SET first_name = CASE WHEN v_has_name THEN first_name ELSE trim(p_first_name) END,
        last_name = CASE WHEN v_has_name THEN last_name ELSE trim(p_last_name) END,
        full_name = CASE WHEN v_has_name THEN full_name ELSE trim(p_first_name) || ' ' || trim(p_last_name) END,
        email = trim(p_email),
        nationality = trim(p_nationality),
        state = trim(p_state),
        city = trim(p_city),
        address = trim(p_address),
        postal_code = trim(p_postal_code),
        default_pickup_location_id = p_location_id,
        is_registered = true,
        updated_at = now()
    WHERE id = p_user_id;

    -- The customer needs an unpaid bill to be able to pay in the app
    IF v_profile.membership_status = 'pending_payment' AND NOT EXISTS (
        SELECT 1 FROM public.membership_payments
        WHERE user_id = p_user_id AND status = 'initiated'::public.payment_status
    ) THEN
        SELECT membership_fee INTO v_fee FROM public.membership_config WHERE id = 1;
        IF v_fee IS NULL THEN
            RAISE EXCEPTION 'Membership fee is not configured.';
        END IF;

        INSERT INTO public.membership_payments (user_id, amount, status, payment_source)
        VALUES (p_user_id, v_fee, 'initiated', 'stripe');
    END IF;

    IF v_referrer_id IS NOT NULL THEN
        SELECT referral_bonus_points, referee_bonus_points
        INTO v_referral_bonus, v_referee_bonus
        FROM public.referral_config
        WHERE id = 1;

        INSERT INTO public.referrals (referrer_id, referee_id, status, bonus_points_awarded, referee_bonus_points_awarded)
        VALUES (v_referrer_id, p_user_id, 'pending', COALESCE(v_referral_bonus, 0), COALESCE(v_referee_bonus, 0))
        ON CONFLICT (referrer_id, referee_id) DO NOTHING;
    END IF;

    RETURN jsonb_build_object('status', 'success');
END;
$_$;

ALTER FUNCTION "public"."admin_complete_registration"("uuid", "text", "text", "text", "text", "text", "text", "uuid", "text", "text", "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."admin_complete_registration"("uuid", "text", "text", "text", "text", "text", "text", "uuid", "text", "text", "text") FROM PUBLIC, "anon";
GRANT ALL ON FUNCTION "public"."admin_complete_registration"("uuid", "text", "text", "text", "text", "text", "text", "uuid", "text", "text", "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_complete_registration"("uuid", "text", "text", "text", "text", "text", "text", "uuid", "text", "text", "text") TO "service_role";
