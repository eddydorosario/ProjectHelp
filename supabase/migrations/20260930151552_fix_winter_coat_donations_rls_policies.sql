/*
# Fix RLS policies for winter_coat_donations

## Problem
The donation form on /winterjassen failed with a 401 RLS error for anonymous visitors.
Two root causes:
1. The admin policy used `FOR ALL` (a single policy covering all CRUD verbs).
   Best practice requires 4 separate per-verb policies.
2. The frontend chained `.select('id').single()` after `.insert(...)`, which
   triggers a read-back of the inserted row. Anon has no SELECT policy on
   this table (by design — donor data is private), so the read-back was
   rejected by RLS, surfacing as a 401 to the user.

## Changes

### 1. RLS policy overhaul on winter_coat_donations
- Dropped the single `admin_crud_winter_donations` FOR ALL policy.
- Created 4 separate admin policies (SELECT, INSERT, UPDATE, DELETE),
  each scoped to `authenticated` with `is_admin()`.
- Kept the existing `public_insert_winter_donations` INSERT policy for
  `anon, authenticated` with `WITH CHECK (true)`.
- Anon can INSERT only; cannot SELECT, UPDATE, or DELETE.
- Donor personal data (name, email, phone) is never exposed to the public.

### 2. New SECURITY DEFINER function: get_winter_coat_stats()
- Returns aggregate counts (total_pledged, total_received) across all
  non-cancelled donations.
- SECURITY DEFINER so it bypasses RLS to compute aggregates without
  exposing individual donation rows.
- Granted EXECUTE to anon and authenticated.
- Replaces the direct SELECT on winter_coat_donations the public page
  used for the progress counter.

## Security
- RLS remains enabled on all three winter_coat_* tables.
- Anon can only INSERT donations and read aggregate stats via the RPC.
- Admins retain full CRUD via 4 separate per-verb policies.
- No donor personal data is ever exposed to anonymous visitors.
*/

-- 1. Drop the FOR ALL admin policy
DROP POLICY IF EXISTS "admin_crud_winter_donations" ON winter_coat_donations;

-- 2. Create 4 separate admin policies
DROP POLICY IF EXISTS "admin_select_winter_donations" ON winter_coat_donations;
CREATE POLICY "admin_select_winter_donations" ON winter_coat_donations
  FOR SELECT TO authenticated
  USING (is_admin());

DROP POLICY IF EXISTS "admin_insert_winter_donations" ON winter_coat_donations;
CREATE POLICY "admin_insert_winter_donations" ON winter_coat_donations
  FOR INSERT TO authenticated
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_update_winter_donations" ON winter_coat_donations;
CREATE POLICY "admin_update_winter_donations" ON winter_coat_donations
  FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_winter_donations" ON winter_coat_donations;
CREATE POLICY "admin_delete_winter_donations" ON winter_coat_donations
  FOR DELETE TO authenticated
  USING (is_admin());

-- 3. SECURITY DEFINER function for public aggregate stats
CREATE OR REPLACE FUNCTION get_winter_coat_stats()
RETURNS TABLE (total_pledged int, total_received int)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SELECT
    COALESCE(SUM(quantity_pledged), 0)::int,
    COALESCE(SUM(quantity_received), 0)::int
  INTO total_pledged, total_received
  FROM winter_coat_donations
  WHERE status <> 'cancelled';

  RETURN NEXT;
END;
$$;

GRANT EXECUTE ON FUNCTION get_winter_coat_stats() TO anon, authenticated;
