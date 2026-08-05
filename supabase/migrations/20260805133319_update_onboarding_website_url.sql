/*
  # Update onboarding function to set website_url automatically

  1. Purpose
     When a new country is onboarded, the organization's website_url must be
     set automatically to https://projecthelpeu.com/{languageCode}. The
     Netherlands keeps https://projecthelp.nl. This update to
     ensure_country_onboarding sets the website_url on insert and updates it
     if the org already exists but has a null/empty website_url.

  2. Changes
     - ensure_country_onboarding now accepts p_intl_domain (defaults to
       'projecthelpeu.com') and sets website_url on the organization.
     - Existing orgs with a null website_url get backfilled.

  3. Idempotency
     - INSERT uses ON CONFLICT (id) DO UPDATE SET website_url only when the
       existing value is null/empty — never overwrites a manually-set URL.
     - The backfill UPDATE is guarded by website_url IS NULL OR website_url = ''.
*/

CREATE OR REPLACE FUNCTION public.ensure_country_onboarding(
  p_org_id        text,
  p_country_code  text,
  p_language      text,
  p_org_name      text DEFAULT NULL,
  p_intl_domain   text DEFAULT 'projecthelpeu.com'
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
  v_website_url    text;
BEGIN
  v_org_name := COALESCE(p_org_name, 'Project HELP ' || v_country_upper);

  -- Netherlands keeps its own domain; all other countries use the intl domain
  IF v_country_upper = 'NL' THEN
    v_website_url := 'https://projecthelp.nl';
  ELSE
    v_website_url := 'https://' || p_intl_domain || '/' || lower(p_language);
  END IF;

  -- ── Organization ───────────────────────────────────────────────────────
  SELECT EXISTS(SELECT 1 FROM organizations WHERE id = p_org_id) INTO v_org_existed;
  IF NOT v_org_existed THEN
    INSERT INTO organizations (id, name, country, language, website_url, is_active, created_at)
    VALUES (p_org_id, v_org_name, v_country_upper, lower(p_language), v_website_url, true, now())
    ON CONFLICT (id) DO UPDATE
      SET website_url = COALESCE(organizations.website_url, EXCLUDED.website_url);
  ELSE
    -- Backfill website_url if missing on an existing org
    UPDATE organizations
    SET website_url = v_website_url
    WHERE id = p_org_id
      AND (website_url IS NULL OR website_url = '');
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
    'language', lower(p_language),
    'website_url', v_website_url
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.ensure_country_onboarding(text, text, text, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ensure_country_onboarding(text, text, text, text, text) TO authenticated;
