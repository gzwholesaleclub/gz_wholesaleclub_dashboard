-- Lets an admin apply the membership coupon on behalf of a customer.
-- Called only by the admin-apply-membership-coupon edge function, which checks
-- the caller is an admin and cancels any open Stripe payment intents first.
CREATE OR REPLACE FUNCTION "public"."admin_apply_membership_coupon"("p_user_id" "uuid", "p_coupon_code" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
    v_profile public.profiles%ROWTYPE;
    v_start_date date := (now() AT TIME ZONE 'utc')::date;
    v_end_date date := (now() AT TIME ZONE 'utc' + INTERVAL '12 months')::date;
    v_promo_successful boolean := false;
BEGIN
    -- 1. Lock the profile so the same customer cannot be activated twice
    SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
    IF v_profile.id IS NULL OR v_profile.role IS DISTINCT FROM 'customer' THEN
        RAISE EXCEPTION 'Customer not found.';
    END IF;

    IF v_profile.is_registered IS NOT TRUE THEN
        RAISE EXCEPTION 'Customer has not completed registration.';
    END IF;

    IF v_profile.membership_status = 'active' THEN
        RAISE EXCEPTION 'Membership is already active.';
    END IF;

    -- 2. Refuse if a Stripe payment for an open bill could still go through
    IF EXISTS (
        SELECT 1
        FROM public.membership_payments mp
        JOIN public.stripe_payments sp ON sp.membership_payments_id = mp.id
        WHERE mp.user_id = p_user_id
          AND mp.status = 'initiated'::public.payment_status
          AND sp.status NOT IN ('canceled', 'failed')
    ) THEN
        RAISE EXCEPTION 'A Stripe payment is still open or completed for this customer.';
    END IF;

    -- 3. Atomic coupon validation (same rules as apply_membership_coupon)
    UPDATE public.membership_coupon
    SET promo_current_usage = promo_current_usage + 1,
        updated_at = now()
    WHERE id = 1
      AND promo_code = trim(p_coupon_code)
      AND promo_is_active = true
      AND promo_current_usage < promo_max_usage
    RETURNING true INTO v_promo_successful;

    IF v_promo_successful IS NOT TRUE THEN
        RAISE EXCEPTION 'Invalid coupon code or promotion limit reached.';
    END IF;

    -- 4. Close the unpaid bill left over from registration or renewal
    UPDATE public.membership_payments
    SET status = 'failed', updated_at = now()
    WHERE user_id = p_user_id
      AND status = 'initiated'::public.payment_status;

    -- 5. Activate
    UPDATE public.profiles
    SET membership_type = 'regular',
        membership_status = 'active',
        membership_start_date = v_start_date,
        membership_end_date = v_end_date,
        updated_at = now()
    WHERE id = p_user_id;

    INSERT INTO public.membership_payments (
        user_id, amount, status,
        payment_source, membership_from, membership_to, updated_at
    )
    VALUES (
        p_user_id, 0.00, 'success',
        'coupon', v_start_date, v_end_date, now()
    );

    RETURN jsonb_build_object('status', 'success');
END;
$$;

ALTER FUNCTION "public"."admin_apply_membership_coupon"("p_user_id" "uuid", "p_coupon_code" "text") OWNER TO "postgres";

-- Supabase grants new functions to anon/authenticated by default, so revoke those explicitly
REVOKE ALL ON FUNCTION "public"."admin_apply_membership_coupon"("p_user_id" "uuid", "p_coupon_code" "text") FROM PUBLIC, "anon", "authenticated";
GRANT ALL ON FUNCTION "public"."admin_apply_membership_coupon"("p_user_id" "uuid", "p_coupon_code" "text") TO "service_role";
