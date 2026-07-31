/*
  # Restrict global access requests and the approval audit trail

  1. Helper functions
    - `public.is_active_admin()` — true when the caller has an active profile with a
      staff role (viewer/editor/country_director/super_admin).
    - `public.is_active_staff_admin()` — true for editor/country_director/super_admin only.
  2. Constraints
    - `global_access_requests.requested_admin_role` limited to viewer/editor/country_director,
      so a public request can never ask to be created as a super_admin.
  3. Security
    - Reading and updating access requests now requires a super admin.
    - The audit trail is readable only by super admins and is no longer client-writable.
*/

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = auth.uid()
      AND up.is_active = true
      AND up.role IN ('viewer', 'editor', 'country_director', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_staff_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = auth.uid()
      AND up.is_active = true
      AND up.role IN ('editor', 'country_director', 'super_admin')
  );
$$;

REVOKE ALL ON FUNCTION public.is_active_admin() FROM public;
REVOKE ALL ON FUNCTION public.is_active_staff_admin() FROM public;
GRANT EXECUTE ON FUNCTION public.is_active_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_active_staff_admin() TO authenticated;

-- 2. Clamp the role a public request may ask for -------------------------------

UPDATE public.global_access_requests
SET requested_admin_role = 'viewer'
WHERE requested_admin_role IS NOT NULL
  AND requested_admin_role NOT IN ('viewer', 'editor', 'country_director');

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'global_access_requests_requested_role_check'
  ) THEN
    ALTER TABLE public.global_access_requests
      ADD CONSTRAINT global_access_requests_requested_role_check
      CHECK (requested_admin_role IS NULL
             OR requested_admin_role IN ('viewer', 'editor', 'country_director'));
  END IF;
END $$;

-- 3. Access request policies ---------------------------------------------------

DROP POLICY IF EXISTS "auth_select_access_requests" ON public.global_access_requests;
DROP POLICY IF EXISTS "auth_update_access_requests" ON public.global_access_requests;

CREATE POLICY "super_admin_select_access_requests"
  ON public.global_access_requests FOR SELECT
  TO authenticated
  USING (public.is_super_admin(auth.uid()));

CREATE POLICY "super_admin_update_access_requests"
  ON public.global_access_requests FOR UPDATE
  TO authenticated
  USING (public.is_super_admin(auth.uid()))
  WITH CHECK (public.is_super_admin(auth.uid()));

-- 4. Audit trail ---------------------------------------------------------------

DROP POLICY IF EXISTS "select_audit_authenticated" ON public.access_request_audit;
DROP POLICY IF EXISTS "insert_audit_service_role" ON public.access_request_audit;

CREATE POLICY "super_admin_select_audit"
  ON public.access_request_audit FOR SELECT
  TO authenticated
  USING (public.is_super_admin(auth.uid()));

REVOKE INSERT, UPDATE, DELETE ON public.access_request_audit FROM anon, authenticated;
