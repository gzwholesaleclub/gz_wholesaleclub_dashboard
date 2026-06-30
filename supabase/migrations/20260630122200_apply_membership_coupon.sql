-- Create function to apply membership coupon post-registration
CREATE OR REPLACE FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_profile public.profiles%ROWTYPE;
    v_start_date date := (now() AT TIME ZONE 'utc')::date;
    v_end_date date := (now() AT TIME ZONE 'utc' + INTERVAL '12 months')::date;
    v_promo_successful boolean := false;
    v_has_initiated_payment boolean;
BEGIN
    -- 1. Security Check
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- 2. Fetch Profile
    SELECT * INTO v_profile FROM public.profiles WHERE id = v_user_id;
    IF v_profile.id IS NULL THEN
        RAISE EXCEPTION 'Profile not found.';
    END IF;

    -- 3. Check is_registered status
    IF v_profile.is_registered IS NOT TRUE THEN
        RAISE EXCEPTION 'User is not registered. Please complete registration first.';
    END IF;

    -- 4. Check if membership is already active
    IF v_profile.membership_status = 'active' THEN
        RAISE EXCEPTION 'Membership is already active.';
    END IF;

    -- 5. Check if any initiated/pending payment exists in membership_payments
    SELECT EXISTS (
        SELECT 1 
        FROM public.membership_payments 
        WHERE user_id = v_user_id 
          AND status = 'initiated'::public.payment_status
    ) INTO v_has_initiated_payment;

    IF v_has_initiated_payment THEN
        RAISE EXCEPTION 'A pending or initiated payment exists. Please cancel the pending payment intent before applying a coupon.';
    END IF;

    -- 6. Atomic Coupon Validation (Single-Row Logic)
    IF p_coupon_code IS NULL OR trim(p_coupon_code) = '' THEN
        RAISE EXCEPTION 'Coupon code cannot be empty.';
    END IF;

    UPDATE public.membership_coupon
    SET promo_current_usage = promo_current_usage + 1,
        updated_at = now()
    WHERE id = 1 
      AND promo_code = trim(p_coupon_code)
      AND promo_is_active = true 
      AND promo_current_usage < promo_max_usage
    RETURNING true INTO v_promo_successful;

    IF v_promo_successful IS NOT TRUE THEN
        RAISE EXCEPTION 'Invalid coupon code or promotion limit reached.'
        USING 
            DETAIL = 'COUPON_INVALID',
            HINT = 'Please check the coupon code and try again.',
            ERRCODE = 'P0001';
    END IF;

    -- 7. Update Profile to Active Regular Membership
    UPDATE public.profiles
    SET
        membership_type = 'regular',
        membership_status = 'active',
        membership_start_date = v_start_date,
        membership_end_date = v_end_date,
        updated_at = now()
    WHERE id = v_user_id;

    -- 8. Record Successful Free Entry in membership_payments
    INSERT INTO public.membership_payments (
        user_id, amount, status, 
        payment_source, membership_from, membership_to, updated_at
    )
    VALUES (
        v_user_id, 0.00, 'success', 
        'coupon', v_start_date, v_end_date, now()
    );

    -- 9. Success Response
    RETURN jsonb_build_object(
        'status', 'success',
        'message', 'Coupon applied successfully! Your membership has been activated.'
    );
END;
$$;

ALTER FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."apply_membership_coupon"("p_coupon_code" "text") TO "service_role";
