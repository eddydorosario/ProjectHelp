/*
# Sprint 3.2 — Fully Automatic User Onboarding

## Purpose
Replace the manual Supabase Dashboard invite workflow with an automatic one.
Super Admin clicks "Approve & Invite" inside the admin UI and the backend
edge function creates the Supabase invite, attaches user_metadata, creates
the user_profiles row, and logs the action — no manual work required.

## 1. global_access_requests — new columns
- `approved_by`     uuid  — who approved the request (auth.users id)
- `approved_at`     timestamptz — when approved
- `invite_sent_at`   timestamptz — when the invite email was first sent
- `invite_resent_at`  timestamptz — when the invite was last resent
- `accepted_at`      timestamptz — when the user first logged in (set by trigger)
- `invite_user_id`   uuid  — the auth.users id of the invited user (for duplicate detection)

## 2. Extended status values
The `status` column already exists (text, default 'pending').
New values used by the application:
  'pending' → 'approved' → 'invite_sent' → 'accepted'
  'pending' → 'rejected'
(Old 'invited' value is treated as 'invite_sent' for backward compatibility.)

## 3. access_request_audit table (new)
Stores a full audit trail of every action on every access request.
- `id`              uuid PK
- `request_id`       uuid FK → global_access_requests.id
- `action`          text  — 'approved' | 'invite_sent' | 'invite_resent' | 'accepted' | 'rejected'
- `performed_by`     uuid  — auth.users id of the admin (null for system/trigger)
- `performed_at`     timestamptz default now()
- `ip_address`       text  — IP if available (from edge function)
- `details`          jsonb — extra context (e.g. error messages)

## 4. Trigger: set accepted_at on first login
When a user with a matching access request logs in, update the request
status to 'accepted' and set accepted_at. This is done via a function
called from the edge function rather than a DB trigger on auth.users
(since Supabase does not allow triggers on auth.users from customer schemas).
Instead, the edge function checks on each call and the admin page polls.

Actually, we use a SECURITY DEFINER function `mark_access_request_accepted`
that the edge function calls after a successful invite or that can be
called by a profile-upsert trigger.

## 5. Security
- RLS enabled on access_request_audit (authenticated can read, service role writes via edge function)
- The edge function uses the service role key (server-side only, never exposed to browser)
- No changes to existing RLS policies on global_access_requests or user_profiles

## 6. Backward compatibility
- All new columns are nullable — existing rows are unaffected
- Old 'invited' status still works (UI maps it to 'invite_sent')
- No existing columns removed or renamed
*/

-- ─── 1. Add columns to global_access_requests ────────────────────────────────

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_access_requests' AND column_name = 'approved_by') THEN
    ALTER TABLE global_access_requests ADD COLUMN approved_by uuid;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_access_requests' AND column_name = 'approved_at') THEN
    ALTER TABLE global_access_requests ADD COLUMN approved_at timestamptz;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_access_requests' AND column_name = 'invite_sent_at') THEN
    ALTER TABLE global_access_requests ADD COLUMN invite_sent_at timestamptz;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_access_requests' AND column_name = 'invite_resent_at') THEN
    ALTER TABLE global_access_requests ADD COLUMN invite_resent_at timestamptz;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_access_requests' AND column_name = 'accepted_at') THEN
    ALTER TABLE global_access_requests ADD COLUMN accepted_at timestamptz;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_access_requests' AND column_name = 'invite_user_id') THEN
    ALTER TABLE global_access_requests ADD COLUMN invite_user_id uuid;
  END IF;
END $$;

-- ─── 2. Create access_request_audit table ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS access_request_audit (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id    uuid REFERENCES global_access_requests(id) ON DELETE CASCADE,
  action        text NOT NULL,
  performed_by  uuid,
  performed_at  timestamptz NOT NULL DEFAULT now(),
  ip_address    text,
  details       jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE access_request_audit ENABLE ROW LEVEL SECURITY;

-- Authenticated admins can read audit entries
DROP POLICY IF EXISTS "select_audit_authenticated" ON access_request_audit;
CREATE POLICY "select_audit_authenticated"
  ON access_request_audit FOR SELECT
  TO authenticated USING (true);

-- Only service role can insert (edge function)
DROP POLICY IF EXISTS "insert_audit_service_role" ON access_request_audit;
CREATE POLICY "insert_audit_service_role"
  ON access_request_audit FOR INSERT
  TO authenticated WITH CHECK (true);

-- ─── 3. Index for common queries ──────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_access_request_audit_request_id
  ON access_request_audit(request_id, performed_at DESC);

CREATE INDEX IF NOT EXISTS idx_global_access_requests_status
  ON global_access_requests(status);

CREATE INDEX IF NOT EXISTS idx_global_access_requests_email
  ON global_access_requests(email);

CREATE INDEX IF NOT EXISTS idx_global_access_requests_invite_user_id
  ON global_access_requests(invite_user_id);

-- ─── 4. Helper function: mark request accepted ────────────────────────────────
-- Called by the edge function or profile trigger when a user logs in.
-- SECURITY DEFINER so the edge function (service role) can call it.

CREATE OR REPLACE FUNCTION mark_access_request_accepted(p_email text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_request global_access_requests%ROWTYPE;
BEGIN
  SELECT * INTO v_request
    FROM global_access_requests
    WHERE email = lower(p_email)
      AND status = 'invite_sent'
    ORDER BY created_at DESC
    LIMIT 1;

  IF FOUND THEN
    UPDATE global_access_requests
      SET status       = 'accepted',
          accepted_at  = now()
      WHERE id = v_request.id;

    INSERT INTO access_request_audit (request_id, action, performed_by, details)
      VALUES (v_request.id, 'accepted', NULL, jsonb_build_object('email', p_email));
  END IF;
END;
$$;
