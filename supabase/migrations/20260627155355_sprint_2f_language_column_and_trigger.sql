-- Sprint 2F: Add language column to user_profiles and upgrade trigger
-- to read language from invite metadata.
--
-- Safe: ADD COLUMN IF NOT EXISTS with DEFAULT 'nl' — existing rows unaffected.
-- Allowed language values: nl, fr, pt, en (CASE guard rejects others → 'nl').

-- 1. Add language column
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'nl';

-- 2. Upgrade auto-create trigger to handle language
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org_id    text;
  v_country   text;
  v_role      text;
  v_language  text;
  v_full_name text;
BEGIN
  -- Read metadata with NL defaults for full backwards compatibility
  v_org_id    := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'organization_id'), ''), 'project-help-nl');
  v_country   := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'country'),         ''), 'NL');
  v_full_name := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'),        ''), '');

  -- Only allowed language codes; everything else falls back to 'nl'
  v_language := CASE COALESCE(NEW.raw_user_meta_data->>'language', '')
    WHEN 'fr' THEN 'fr'
    WHEN 'pt' THEN 'pt'
    WHEN 'en' THEN 'en'
    WHEN 'nl' THEN 'nl'
    ELSE           'nl'
  END;

  -- Security guard: super_admin cannot be granted via invite metadata
  v_role := CASE COALESCE(NEW.raw_user_meta_data->>'role', '')
    WHEN 'country_director' THEN 'country_director'
    WHEN 'editor'           THEN 'editor'
    WHEN 'viewer'           THEN 'viewer'
    ELSE                         'viewer'
  END;

  INSERT INTO public.user_profiles (
    id,
    email,
    full_name,
    role,
    country,
    organization_id,
    language,
    is_active,
    auth_role,
    permissions,
    can_access_all_countries
  )
  VALUES (
    NEW.id,
    NEW.email,
    v_full_name,
    v_role,
    v_country,
    v_org_id,
    v_language,
    true,
    v_role,
    '{}',
    false
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;
