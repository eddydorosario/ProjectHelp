-- Sprint 2E.1: Upgrade handle_new_auth_user() to read organization_id, country,
-- and role from invite metadata. Falls back to NL defaults when metadata is absent,
-- so all existing NL invite behavior is unchanged.
--
-- Security: super_admin cannot be granted via metadata — must be set manually.
-- ON CONFLICT DO NOTHING preserved — existing profiles are never overwritten.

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
  v_full_name text;
BEGIN
  -- Read metadata with NL defaults for full backwards compatibility
  v_org_id    := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'organization_id'), ''), 'project-help-nl');
  v_country   := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'country'),         ''), 'NL');
  v_full_name := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'),        ''), '');

  -- Security guard: only safe roles may be set via invite metadata.
  -- super_admin must always be granted manually via the dashboard.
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
    true,
    v_role,
    '{}',
    false
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;
