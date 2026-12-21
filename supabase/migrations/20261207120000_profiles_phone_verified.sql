-- Mirror auth.users.phone_confirmed_at onto profiles so the dashboard can show and filter it
ALTER TABLE "public"."profiles"
    ADD COLUMN IF NOT EXISTS "is_phone_verified" boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION "public"."handle_phone_verification_update"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  UPDATE public.profiles
  SET is_phone_verified = (NEW.phone_confirmed_at IS NOT NULL)
  WHERE id = NEW.id;

  RETURN NEW;
END;
$$;

ALTER FUNCTION "public"."handle_phone_verification_update"() OWNER TO "postgres";

-- Triggers fire in name order: "zz_" runs after the one that creates the profile
DROP TRIGGER IF EXISTS "zz_sync_phone_verified" ON "auth"."users";
CREATE TRIGGER "zz_sync_phone_verified"
    AFTER INSERT OR UPDATE OF "phone_confirmed_at" ON "auth"."users"
    FOR EACH ROW EXECUTE FUNCTION "public"."handle_phone_verification_update"();

-- Backfill existing customers
UPDATE "public"."profiles" p
SET is_phone_verified = true
FROM "auth"."users" u
WHERE u.id = p.id AND u.phone_confirmed_at IS NOT NULL;
