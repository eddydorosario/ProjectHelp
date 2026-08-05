/*
  # Idempotent country onboarding function

  1. Purpose
     When a super admin approves the first access request for a new country,
     the system must automatically create every required database record:
     the organization, the country, and the language_settings row. This
     function does all three idempotently — running it multiple times never
     creates duplicates.

  2. New function: ensure_country_onboarding(p_org_id, p_country_code, p_language, p_org_name)
     - Inserts organization if it does not exist (ON CONFLICT DO NOTHING).
     - Inserts country if it does not exist (ON CONFLICT DO NOTHING).
     - Inserts language_settings if it does not exist (ON CONFLICT DO NOTHING).
     - Returns a JSON object with the created/existing state of each record.

  3. Security
     - SECURITY DEFINER, search_path pinned to public, pg_temp.
     - EXECUTE granted to authenticated only (called from the edge function
       with the service-role key, which runs as authenticated).

  4. Idempotency
     All three inserts use ON CONFLICT DO NOTHING. The function can be called
     any number of times for the same country with no side effects beyond the
     first call.
*/

CREATE OR REPLACE FUNCTION public.ensure_country_onboarding(
  p_org_id        text,
  p_country_code  text,
  p_language      text,
  p_org_name      text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_org_existed    boolean;
  v_country_existed boolean;
  v_locale_existed boolean;
  v_org_name       text;
  v_country_upper  text := upper(p_country_code);
BEGIN
  -- Resolve org name
  v_org_name := COALESCE(p_org_name, 'Project HELP ' || v_country_upper);

  -- ── Organization ───────────────────────────────────────────────────────
  SELECT EXISTS(SELECT 1 FROM organizations WHERE id = p_org_id) INTO v_org_existed;
  IF NOT v_org_existed THEN
    INSERT INTO organizations (id, name, country, language, is_active, created_at)
    VALUES (p_org_id, v_org_name, v_country_upper, lower(p_language), true, now())
    ON CONFLICT (id) DO NOTHING;
  END IF;

  -- ── Country ────────────────────────────────────────────────────────────
  SELECT EXISTS(SELECT 1 FROM countries WHERE code = v_country_upper) INTO v_country_existed;
  IF NOT v_country_existed THEN
    INSERT INTO countries (code, name, native_name, default_language, region, is_active, created_at, display_order)
    VALUES (
      v_country_upper,
      v_org_name,
      v_org_name,
      lower(p_language),
      'Europe',
      true,
      now(),
      (SELECT COALESCE(MAX(display_order), 0) + 1 FROM countries)
    )
    ON CONFLICT (code) DO NOTHING;
  END IF;

  -- ── Language settings ──────────────────────────────────────────────────
  SELECT EXISTS(SELECT 1 FROM language_settings WHERE locale = lower(p_language)) INTO v_locale_existed;
  IF NOT v_locale_existed THEN
    INSERT INTO language_settings (locale, label, enabled, coming_soon_mode)
    VALUES (lower(p_language), lower(p_language), true, false)
    ON CONFLICT (locale) DO NOTHING;
  END IF;

  RETURN jsonb_build_object(
    'organization_created', NOT v_org_existed,
    'country_created', NOT v_country_existed,
    'locale_created', NOT v_locale_existed,
    'organization_id', p_org_id,
    'country_code', v_country_upper,
    'language', lower(p_language)
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.ensure_country_onboarding(text, text, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ensure_country_onboarding(text, text, text, text) TO authenticated;
