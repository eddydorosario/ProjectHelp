/*
# HelpWall European Translation System + Admin Roles

## Purpose
Extends the existing help_wall_translations table with a translation_status column,
adds display_order to countries for sortable country management, and enforces
country-scoped RLS on help_wall_posts so country admins can only manage their own
country's submissions.

## Changes

### 1. help_wall_translations: add translation_status
- New column `translation_status` text NOT NULL DEFAULT 'pending'
  - Values: 'pending', 'translated', 'approved', 'failed'
- Added index on (post_id, translation_status) for status filtering

### 2. countries: add display_order
- New column `display_order` integer NOT NULL DEFAULT 0
- Added index on display_order for sorted listing

### 3. help_wall_posts: country-scoped RLS
- Drops the existing broad UPDATE and DELETE policies
- Adds country-scoped UPDATE policy: super_admin OR country_director for own country OR editor for own country
- Adds country-scoped DELETE policy: same logic
- Adds a helper SECURITY DEFINER function `is_helpwall_admin(country_code text)`
  that checks user_profiles.role and country/can_access_all_countries

### 4. help_wall_translations: country-scoped RLS
- Drops existing broad INSERT/UPDATE/DELETE policies
- Adds country-scoped policies using the same is_helpwall_admin helper

## Security
- All write operations on help_wall_posts and help_wall_translations now require
  the user to be an authenticated admin for the post's country_code (or super_admin).
- Public SELECT remains open to anon+authenticated (status = 'approved' for posts,
  all translations visible).
- The is_helpwall_admin function uses auth.uid() to look up user_profiles.
*/

-- 1. Add translation_status to help_wall_translations
ALTER TABLE help_wall_translations
  ADD COLUMN IF NOT EXISTS translation_status text NOT NULL DEFAULT 'pending';

CREATE INDEX IF NOT EXISTS idx_help_wall_translations_status
  ON help_wall_translations (post_id, translation_status);

-- 2. Add display_order to countries
ALTER TABLE countries
  ADD COLUMN IF NOT EXISTS display_order integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_countries_display_order
  ON countries (display_order);

-- 3. Helper function: is_helpwall_admin(country_code)
-- Returns true if the current user is super_admin, has can_access_all_countries,
-- or is a country_director/editor for the given country.
CREATE OR REPLACE FUNCTION is_helpwall_admin(target_country text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_profiles up
    WHERE up.id = auth.uid()
    AND up.is_active = true
    AND (
      up.role = 'super_admin'
      OR up.can_access_all_countries = true
      OR (up.role IN ('country_director', 'editor') AND up.country = target_country)
    )
  )
$$;

-- 4. help_wall_posts: country-scoped UPDATE policy
DROP POLICY IF EXISTS "update_help_wall_posts" ON help_wall_posts;
DROP POLICY IF EXISTS "country_scoped_update_help_wall_posts" ON help_wall_posts;

CREATE POLICY "country_scoped_update_help_wall_posts"
ON help_wall_posts FOR UPDATE
TO authenticated
USING (is_helpwall_admin(country_code))
WITH CHECK (is_helpwall_admin(country_code));

-- 5. help_wall_posts: country-scoped DELETE policy
DROP POLICY IF EXISTS "delete_help_wall_posts" ON help_wall_posts;
DROP POLICY IF EXISTS "country_scoped_delete_help_wall_posts" ON help_wall_posts;

CREATE POLICY "country_scoped_delete_help_wall_posts"
ON help_wall_posts FOR DELETE
TO authenticated
USING (is_helpwall_admin(country_code));

-- 6. help_wall_translations: country-scoped write policies
-- SELECT stays open (already exists)
DROP POLICY IF EXISTS "insert_help_wall_translations" ON help_wall_translations;
DROP POLICY IF EXISTS "update_help_wall_translations" ON help_wall_translations;
DROP POLICY IF EXISTS "delete_help_wall_translations" ON help_wall_translations;

CREATE POLICY "country_scoped_insert_help_wall_translations"
ON help_wall_translations FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM help_wall_posts hwp
    WHERE hwp.id = help_wall_translations.post_id
    AND is_helpwall_admin(hwp.country_code)
  )
);

CREATE POLICY "country_scoped_update_help_wall_translations"
ON help_wall_translations FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM help_wall_posts hwp
    WHERE hwp.id = help_wall_translations.post_id
    AND is_helpwall_admin(hwp.country_code)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM help_wall_posts hwp
    WHERE hwp.id = help_wall_translations.post_id
    AND is_helpwall_admin(hwp.country_code)
  )
);

CREATE POLICY "country_scoped_delete_help_wall_translations"
ON help_wall_translations FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM help_wall_posts hwp
    WHERE hwp.id = help_wall_translations.post_id
    AND is_helpwall_admin(hwp.country_code)
  )
);

-- 7. user_profiles: allow admins to read all profiles (needed for moderator management)
DROP POLICY IF EXISTS "admins_read_all_profiles" ON user_profiles;
CREATE POLICY "admins_read_all_profiles"
ON user_profiles FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles up
    WHERE up.id = auth.uid()
    AND up.is_active = true
    AND up.role IN ('super_admin', 'country_director')
  )
);
