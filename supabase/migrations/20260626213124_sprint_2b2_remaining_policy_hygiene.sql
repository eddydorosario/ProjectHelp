-- ============================================================
-- Sprint 2B.2 — Remaining Policy Hygiene
-- Targeted fixes per dependency analysis.
-- analytics_daily INSERT/UPDATE intentionally kept for anon
--   (lib/analytics.ts flush() runs client-side via anon key).
-- partners write kept for anon
--   (PIN admin has no Supabase Auth session — is anon role).
-- ============================================================

-- ─── ANALYTICS_DAILY ─────────────────────────────────────────────────────────
-- Remove: anon SELECT — aggregate daily stats shouldn't be publicly readable.
-- KEEP: anon INSERT and anon UPDATE — required by lib/analytics.ts flush() which
--   runs in the browser using the anon key. Removing these would silently break
--   all daily analytics aggregation for every public visitor.
DROP POLICY IF EXISTS "Anyone can read daily analytics" ON analytics_daily;

-- Add: authenticated SELECT so admin analytics page continues to work.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'analytics_daily'
      AND policyname = 'Authenticated users can read daily analytics'
  ) THEN
    CREATE POLICY "Authenticated users can read daily analytics" ON analytics_daily
      FOR SELECT TO authenticated USING (true);
  END IF;
END $$;

-- ─── PARTNERS ────────────────────────────────────────────────────────────────
-- Current state: all three write policies (INSERT/UPDATE/DELETE) have
--   roles = {anon, authenticated} despite being named "Authenticated can ...".
-- Root cause: the admin partners page uses the standard supabase client which
--   runs as anon (PIN admin has no Supabase Auth session yet).
-- SAFE change: restrict the SELECT policy to be explicit (it is already correct).
-- DEFERRED: write policy tightening — blocked until PIN admin is replaced with
--   Supabase Auth (Sprint 3+). Removing anon write now would break the partners
--   admin page for all current PIN-authenticated admins.
-- No changes applied to partners in this sprint.
-- Status: documented risk, deferred.

-- ─── CONTACT_REQUESTS ────────────────────────────────────────────────────────
-- Current state: only one policy (public INSERT). No SELECT for authenticated.
-- Admin reads contact submissions today only because the service-role key
-- bypasses RLS. Add authenticated SELECT so it works cleanly.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'contact_requests'
      AND policyname = 'Authenticated users can read contact requests'
  ) THEN
    CREATE POLICY "Authenticated users can read contact requests" ON contact_requests
      FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'contact_requests'
      AND policyname = 'Authenticated users can update contact requests'
  ) THEN
    CREATE POLICY "Authenticated users can update contact requests" ON contact_requests
      FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;
END $$;

-- ─── COUNTRIES ────────────────────────────────────────────────────────────────
-- Current state: FOR ALL TO authenticated (any authenticated user can manage).
-- Goal: only super_admin may write. Regular authenticated users may only read.
-- The Global OS login page uses Supabase Auth — super_admin is authenticated.
-- Pattern: subquery on user_profiles to check role = 'super_admin'.
-- This is safe: auth.uid() returns the logged-in user's id; the super_admin's
-- own row is readable via the existing "Users can read own profile" policy,
-- making the subquery non-recursive for the user performing the check.

DROP POLICY IF EXISTS "Authenticated can manage countries" ON countries;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'countries'
      AND policyname = 'Super admin can insert countries'
  ) THEN
    CREATE POLICY "Super admin can insert countries" ON countries
      FOR INSERT TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
            AND role = 'super_admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'countries'
      AND policyname = 'Super admin can update countries'
  ) THEN
    CREATE POLICY "Super admin can update countries" ON countries
      FOR UPDATE TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
            AND role = 'super_admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
            AND role = 'super_admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'countries'
      AND policyname = 'Super admin can delete countries'
  ) THEN
    CREATE POLICY "Super admin can delete countries" ON countries
      FOR DELETE TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
            AND role = 'super_admin'
        )
      );
  END IF;
END $$;
-- Note: "Anyone can read active countries" (anon+auth SELECT, is_active=true)
-- is intentionally kept — public site and global-os helpers use it.

-- ─── ORGANIZATIONS ────────────────────────────────────────────────────────────
-- Same pattern as countries.

DROP POLICY IF EXISTS "Authenticated can manage organizations" ON organizations;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'organizations'
      AND policyname = 'Super admin can insert organizations'
  ) THEN
    CREATE POLICY "Super admin can insert organizations" ON organizations
      FOR INSERT TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
            AND role = 'super_admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'organizations'
      AND policyname = 'Super admin can update organizations'
  ) THEN
    CREATE POLICY "Super admin can update organizations" ON organizations
      FOR UPDATE TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
            AND role = 'super_admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
            AND role = 'super_admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'organizations'
      AND policyname = 'Super admin can delete organizations'
  ) THEN
    CREATE POLICY "Super admin can delete organizations" ON organizations
      FOR DELETE TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE id = auth.uid()
            AND role = 'super_admin'
        )
      );
  END IF;
END $$;
-- Note: "Anyone can read active organizations" (anon+auth SELECT) is kept.

-- ─── USER_PROFILES ────────────────────────────────────────────────────────────
-- Current state: users can only read/update their own row.
-- Problem: super_admin cannot list all profiles (needed for /admin/global-os
--   profile diagnostics and future user management).
-- Add: super_admin SELECT all profiles.
-- Add: super_admin can update any profile (for role/org assignment).
-- Keep: user self-read and self-update policies untouched.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'user_profiles'
      AND policyname = 'Super admin can read all profiles'
  ) THEN
    CREATE POLICY "Super admin can read all profiles" ON user_profiles
      FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM user_profiles up2
          WHERE up2.id = auth.uid()
            AND up2.role = 'super_admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'user_profiles'
      AND policyname = 'Super admin can update any profile'
  ) THEN
    CREATE POLICY "Super admin can update any profile" ON user_profiles
      FOR UPDATE TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM user_profiles up2
          WHERE up2.id = auth.uid()
            AND up2.role = 'super_admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM user_profiles up2
          WHERE up2.id = auth.uid()
            AND up2.role = 'super_admin'
        )
      );
  END IF;
END $$;
-- Note: existing "Users can read own profile" and "Users can update own profile"
-- policies are kept. Login flow and useAuth hook are unaffected.
