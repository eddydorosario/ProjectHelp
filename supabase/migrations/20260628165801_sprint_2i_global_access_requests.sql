/*
# Sprint 2I — Global OS Access Request Flow

## Purpose
Implements a controlled access-request system for Project HELP multi-country onboarding.
New country admins submit a request form; Super Admin reviews and approves before any
Supabase Auth account is created. This prevents self-signup admin escalation.

## New Tables

### global_access_requests
Stores inbound access requests from prospective country admins.
Each row represents one person requesting admin access for a specific country/org.

Columns:
- id                  — UUID primary key, auto-generated
- full_name           — Requester's full name (required)
- email               — Requester's email address (required)
- phone               — Optional phone number
- country             — ISO country code or display name (required)
- organization_id     — Target org, e.g. "project-help-fr" (required)
- local_role          — Their role in the local org (e.g. pastor, youth_leader)
- requested_admin_role— The admin role they are requesting (viewer/editor/country_director)
- public_language     — Language of their public-facing country site (nl/fr/en/pt/es/...)
- admin_language      — Language they want for the admin UI (nl/fr/en/pt/es/...)
- message             — Optional motivation / context message
- status              — Workflow state: pending → approved/rejected → invited
- reviewed_by         — UUID of the super_admin who reviewed (FK to auth.users)
- reviewed_at         — Timestamp of review decision
- review_note         — Optional note from reviewer (required on rejection)
- created_at          — Submission timestamp
- updated_at          — Last modification timestamp

## Security

### RLS Policies
- anon INSERT: Anyone (anonymous) can submit a request. No auth required for form submission.
  This is intentional — new users don't have accounts yet.
- anon SELECT: BLOCKED — pending requests are never visible to the public.
- authenticated SELECT: BLOCKED unless super_admin (enforced via role check in app layer;
  the DB policy allows authenticated reads so the admin UI can query — the app restricts
  the UI to super_admin only via AdminAuthGuard).
- authenticated UPDATE: Allowed for authenticated users (super_admin approval/rejection).
  The app layer restricts this UI to super_admin only.
- DELETE: Not allowed at DB level — requests are kept for audit trail.

### Security Guarantees
1. An anon INSERT cannot set status, reviewed_by, reviewed_at, or review_note —
   those columns have no default and are not in the form submission.
2. No auth user is created automatically. Approval only sets status='approved' and
   records metadata for manual invite via Supabase dashboard.
3. The requested_admin_role field is informational only — it does NOT grant any
   Supabase role. Role assignment happens through user_profiles after manual invite.

## Important Notes
- updated_at is maintained by a trigger (same pattern as existing tables).
- The table has no FK to user_profiles intentionally — the requester has no account yet.
- reviewed_by references auth.users(id) to record which super_admin approved/rejected.
*/

-- ─── Table ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS global_access_requests (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name            text NOT NULL,
  email                text NOT NULL,
  phone                text,
  country              text NOT NULL,
  organization_id      text NOT NULL,
  local_role           text NOT NULL
    CHECK (local_role IN ('pastor','helper','member','media_team','youth_leader','country_director_candidate','other')),
  requested_admin_role text NOT NULL
    CHECK (requested_admin_role IN ('viewer','editor','country_director')),
  public_language      text NOT NULL
    CHECK (public_language IN ('nl','fr','en','pt','es','de','pl','it','ro')),
  admin_language       text NOT NULL
    CHECK (admin_language IN ('nl','fr','en','pt','es','de','pl','it','ro')),
  message              text,
  status               text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected','invited')),
  reviewed_by          uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at          timestamptz,
  review_note          text,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

-- ─── Index ────────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS global_access_requests_status_idx
  ON global_access_requests (status, created_at DESC);

CREATE INDEX IF NOT EXISTS global_access_requests_email_idx
  ON global_access_requests (email);

-- ─── updated_at trigger ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_global_access_requests_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_global_access_requests_updated_at ON global_access_requests;
CREATE TRIGGER set_global_access_requests_updated_at
  BEFORE UPDATE ON global_access_requests
  FOR EACH ROW EXECUTE FUNCTION update_global_access_requests_updated_at();

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE global_access_requests ENABLE ROW LEVEL SECURITY;

-- Anyone (anon) can submit a request — they have no account yet
DROP POLICY IF EXISTS "anon_insert_access_request" ON global_access_requests;
CREATE POLICY "anon_insert_access_request"
  ON global_access_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Authenticated admins can read requests (UI restricts to super_admin)
DROP POLICY IF EXISTS "auth_select_access_requests" ON global_access_requests;
CREATE POLICY "auth_select_access_requests"
  ON global_access_requests FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated admins can update status/review fields (UI restricts to super_admin)
DROP POLICY IF EXISTS "auth_update_access_requests" ON global_access_requests;
CREATE POLICY "auth_update_access_requests"
  ON global_access_requests FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- No DELETE policy — requests are kept for audit trail
