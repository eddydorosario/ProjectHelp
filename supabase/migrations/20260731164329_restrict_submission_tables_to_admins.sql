/*
  # Restrict inbound submission tables to admins

  1. Security
    - Contact requests, workshop requests, event registrations and the language
      waitlist could be read, updated and deleted by ANY signed-in account.
      Reads/writes now require an active admin profile.
    - Anonymous visitors could read registrant names, e-mail addresses and phone
      numbers from `event_registrations`. Anonymous SELECT is narrowed with
      column privileges to the fields the public event pages actually count.
    - Super admins can still write the access-request audit trail.
*/

-- Audit trail: super admins may append entries (used by the reject flow) -------
GRANT INSERT ON public.access_request_audit TO authenticated;
DROP POLICY IF EXISTS "super_admin_insert_audit" ON public.access_request_audit;
CREATE POLICY "super_admin_insert_audit"
  ON public.access_request_audit FOR INSERT
  TO authenticated
  WITH CHECK (public.is_super_admin(auth.uid()));

-- contact_requests -------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can read contact requests" ON public.contact_requests;
DROP POLICY IF EXISTS "Authenticated users can update contact requests" ON public.contact_requests;

CREATE POLICY "Admins can read contact requests"
  ON public.contact_requests FOR SELECT
  TO authenticated USING (public.is_active_admin());

CREATE POLICY "Admins can update contact requests"
  ON public.contact_requests FOR UPDATE
  TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

REVOKE SELECT, UPDATE, DELETE ON public.contact_requests FROM anon;

-- workshop_requests ------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can submit a workshop request" ON public.workshop_requests;
DROP POLICY IF EXISTS "Authenticated users can view workshop requests" ON public.workshop_requests;
DROP POLICY IF EXISTS "Authenticated users can update workshop requests" ON public.workshop_requests;
DROP POLICY IF EXISTS "Authenticated users can delete workshop requests" ON public.workshop_requests;

CREATE POLICY "Admins can view workshop requests"
  ON public.workshop_requests FOR SELECT
  TO authenticated USING (public.is_active_admin());

CREATE POLICY "Admins can update workshop requests"
  ON public.workshop_requests FOR UPDATE
  TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete workshop requests"
  ON public.workshop_requests FOR DELETE
  TO authenticated USING (public.is_active_staff_admin());

REVOKE SELECT, UPDATE, DELETE ON public.workshop_requests FROM anon;

-- language_waitlist ------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can view waitlist" ON public.language_waitlist;
DROP POLICY IF EXISTS "Authenticated users can update waitlist" ON public.language_waitlist;
DROP POLICY IF EXISTS "Authenticated users can delete waitlist entries" ON public.language_waitlist;

CREATE POLICY "Admins can view waitlist"
  ON public.language_waitlist FOR SELECT
  TO authenticated USING (public.is_active_admin());

CREATE POLICY "Admins can update waitlist"
  ON public.language_waitlist FOR UPDATE
  TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete waitlist entries"
  ON public.language_waitlist FOR DELETE
  TO authenticated USING (public.is_active_staff_admin());

REVOKE SELECT, UPDATE, DELETE ON public.language_waitlist FROM anon;

-- event_registrations ----------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated can read registrations" ON public.event_registrations;
DROP POLICY IF EXISTS "Authenticated can update registrations" ON public.event_registrations;
DROP POLICY IF EXISTS "Authenticated can delete registrations" ON public.event_registrations;

CREATE POLICY "Admins can read registrations"
  ON public.event_registrations FOR SELECT
  TO authenticated USING (public.is_active_admin());

CREATE POLICY "Admins can update registrations"
  ON public.event_registrations FOR UPDATE
  TO authenticated USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete registrations"
  ON public.event_registrations FOR DELETE
  TO authenticated USING (public.is_active_staff_admin());

-- Public pages only need to COUNT confirmed reservations, never the personal data.
REVOKE SELECT, UPDATE, DELETE ON public.event_registrations FROM anon;
GRANT SELECT (id, event_id, status) ON public.event_registrations TO anon;
