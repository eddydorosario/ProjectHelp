/*
# Create the JvO Ally Up registration system

## Purpose
Adds an isolated registration system for the new /ally-up event without
changing existing Project HELP tables, routes, or functionality.

## New table
- `jvo_ally_up_registrations`
- `id`: UUID primary key.
- `name`: participant name.
- `whatsapp`: normalized WhatsApp number.
- `group_name`: SPORT, MEDIA, CULTUUR, or PROFESSIONALS.
- `specialty`: optional talent or learning interest.
- `location`: event location, default Almere.
- `event_name`: event name, default Ally Up.
- `consent`: required contact consent.
- `consent_timestamp`: time consent was recorded.
- `created_at`, `updated_at`: audit timestamps.

## Public access
- Anonymous visitors cannot read, update, or delete registration rows.
- Anonymous visitors can call only `create_jvo_ally_up_registration`, which
  validates and stores a registration server-side.
- Anonymous visitors can call only `get_jvo_ally_up_counts`, which returns
  group counts and total count, never personal data.

## Admin access
- Authenticated Project HELP admins can read and manage registrations.
- Admin checks use the existing `is_admin()` function.
- RLS stays enabled and is expressed through separate CRUD policies.

## Validation and privacy
- Group names are allowlisted server-side.
- Names and specialties have bounded lengths.
- WhatsApp numbers are normalized and must contain a plausible international
  phone number.
- Consent must be true.
- No public SELECT policy is created.
*/

CREATE TABLE IF NOT EXISTS public.jvo_ally_up_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  whatsapp text NOT NULL CHECK (char_length(whatsapp) BETWEEN 8 AND 20),
  group_name text NOT NULL CHECK (group_name IN ('SPORT', 'MEDIA', 'CULTUUR', 'PROFESSIONALS')),
  specialty text CHECK (specialty IS NULL OR char_length(specialty) <= 500),
  location text NOT NULL DEFAULT 'Almere' CHECK (location = 'Almere'),
  event_name text NOT NULL DEFAULT 'Ally Up' CHECK (event_name = 'Ally Up'),
  consent boolean NOT NULL DEFAULT false CHECK (consent = true),
  consent_timestamp timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_jvo_ally_up_group_name ON public.jvo_ally_up_registrations(group_name);
CREATE INDEX IF NOT EXISTS idx_jvo_ally_up_created_at ON public.jvo_ally_up_registrations(created_at DESC);

ALTER TABLE public.jvo_ally_up_registrations ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.jvo_ally_up_registrations FROM anon;

DROP POLICY IF EXISTS "jvo_ally_up_admin_select" ON public.jvo_ally_up_registrations;
CREATE POLICY "jvo_ally_up_admin_select" ON public.jvo_ally_up_registrations
  FOR SELECT TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "jvo_ally_up_admin_insert" ON public.jvo_ally_up_registrations;
CREATE POLICY "jvo_ally_up_admin_insert" ON public.jvo_ally_up_registrations
  FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "jvo_ally_up_admin_update" ON public.jvo_ally_up_registrations;
CREATE POLICY "jvo_ally_up_admin_update" ON public.jvo_ally_up_registrations
  FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "jvo_ally_up_admin_delete" ON public.jvo_ally_up_registrations;
CREATE POLICY "jvo_ally_up_admin_delete" ON public.jvo_ally_up_registrations
  FOR DELETE TO authenticated USING (is_admin());

CREATE OR REPLACE FUNCTION public.create_jvo_ally_up_registration(
  p_name text,
  p_whatsapp text,
  p_group_name text,
  p_specialty text DEFAULT NULL,
  p_consent boolean DEFAULT false
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text := btrim(coalesce(p_name, ''));
  v_phone text := regexp_replace(btrim(coalesce(p_whatsapp, '')), '[^0-9+]', '', 'g');
  v_specialty text := NULLIF(btrim(coalesce(p_specialty, '')), '');
  v_group text := upper(btrim(coalesce(p_group_name, '')));
  v_digits text;
  v_id uuid;
BEGIN
  IF char_length(v_name) < 1 OR char_length(v_name) > 120 THEN
    RAISE EXCEPTION 'Invalid registration data';
  END IF;

  IF v_phone LIKE '00%' THEN
    v_phone := '+' || substr(v_phone, 3);
  ELSIF v_phone LIKE '0%' THEN
    v_phone := '+31' || substr(v_phone, 2);
  END IF;

  v_digits := regexp_replace(v_phone, '[^0-9]', '', 'g');
  IF v_phone !~ '^\+[0-9]{8,15}$' OR char_length(v_digits) < 8 OR char_length(v_digits) > 15 THEN
    RAISE EXCEPTION 'Invalid registration data';
  END IF;

  IF v_group NOT IN ('SPORT', 'MEDIA', 'CULTUUR', 'PROFESSIONALS') THEN
    RAISE EXCEPTION 'Invalid registration data';
  END IF;

  IF v_specialty IS NOT NULL AND char_length(v_specialty) > 500 THEN
    RAISE EXCEPTION 'Invalid registration data';
  END IF;

  IF coalesce(p_consent, false) IS NOT TRUE THEN
    RAISE EXCEPTION 'Invalid registration data';
  END IF;

  INSERT INTO public.jvo_ally_up_registrations (
    name, whatsapp, group_name, specialty, location, event_name, consent, consent_timestamp
  ) VALUES (
    v_name, v_phone, v_group, v_specialty, 'Almere', 'Ally Up', true, now()
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_jvo_ally_up_registration(text, text, text, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_jvo_ally_up_registration(text, text, text, text, boolean) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_jvo_ally_up_counts()
RETURNS TABLE (group_name text, registration_count bigint)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT groups.group_name, count(registrations.id)::bigint
  FROM unnest(ARRAY['SPORT', 'MEDIA', 'CULTUUR', 'PROFESSIONALS']::text[]) AS groups(group_name)
  LEFT JOIN public.jvo_ally_up_registrations registrations
    ON registrations.group_name = groups.group_name
  GROUP BY groups.group_name
  ORDER BY groups.group_name;
$$;

REVOKE ALL ON FUNCTION public.get_jvo_ally_up_counts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_jvo_ally_up_counts() TO anon, authenticated;
