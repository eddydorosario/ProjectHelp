/*
  # Complete Poland onboarding, add Polish locale, extend status constraint

  1. Purpose
     The Poland registration was left half-finished: the organization, country
     and user profile exist, but the access request is still "pending" and the
     Polish locale was never registered in language_settings. The status check
     on global_access_requests also only allowed pending/approved/rejected/invited
     — missing the "invite_sent" and "accepted" states the edge function and UI
     already use. This migration fixes all of that so Adam can log in and manage
     Project HELP Poland immediately.

  2. Changes
     - Alter the global_access_requests_status_check constraint to also allow
       'invite_sent' and 'accepted'.
     - Insert language_settings row for locale "pl" if it does not exist.
     - Mark the Poland access request (centerpomocy@gmail.com) as accepted,
       filling approved_by, approved_at, invite_sent_at, accepted_at and
       invite_user_id from the existing user_profiles row.
     - Insert an audit row recording the manual completion (idempotent).

  3. Idempotency
     - language_settings insert uses ON CONFLICT (locale) DO NOTHING.
     - The access request update is guarded by status = 'pending'.
     - The audit insert uses ON CONFLICT DO NOTHING.
*/

-- ── Extend status check ──────────────────────────────────────────────────────
ALTER TABLE global_access_requests
  DROP CONSTRAINT IF EXISTS global_access_requests_status_check;

ALTER TABLE global_access_requests
  ADD CONSTRAINT global_access_requests_status_check
  CHECK (status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text, 'invited'::text, 'invite_sent'::text, 'accepted'::text]));

-- ── Polish locale ───────────────────────────────────────────────────────────
INSERT INTO language_settings (locale, label, enabled, coming_soon_mode)
VALUES ('pl', 'Polski', true, false)
ON CONFLICT (locale) DO NOTHING;

-- ── Complete the Poland access request ───────────────────────────────────────
UPDATE global_access_requests
SET status          = 'accepted',
    approved_by     = '697c6f3d-aa66-413b-820e-4b285233aaf1',
    approved_at     = now(),
    invite_sent_at  = COALESCE(invite_sent_at, now()),
    accepted_at     = COALESCE(accepted_at, now()),
    invite_user_id  = '78b0ba32-5309-4926-adca-d951a1f00ca9',
    reviewed_by     = COALESCE(reviewed_by, '697c6f3d-aa66-413b-820e-4b285233aaf1'),
    reviewed_at     = COALESCE(reviewed_at, now()),
    updated_at      = now()
WHERE email = 'centerpomocy@gmail.com'
  AND status = 'pending';

-- ── Audit row (idempotent) ────────────────────────────────────────────────────
INSERT INTO access_request_audit (request_id, action, performed_by, details)
SELECT id, 'accepted', '697c6f3d-aa66-413b-820e-4b285233aaf1',
       jsonb_build_object('note', 'Onboarding completed by migration', 'user_id', '78b0ba32-5309-4926-adca-d951a1f00ca9')
FROM global_access_requests
WHERE email = 'centerpomocy@gmail.com'
ON CONFLICT DO NOTHING;
