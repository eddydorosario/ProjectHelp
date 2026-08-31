/*
# Org-aware RLS for website_content

Replaces the existing policies with organization-scoped policies.

## Policy Design

### SELECT (public read)
- anon: can read visible rows (for public website rendering)
- authenticated: staff admins can read their own org's rows, or all rows
  if super_admin / can_access_all_countries

### INSERT
- authenticated staff admins can insert rows for their own org
  (or any org if super_admin / can_access_all_countries)

### UPDATE
- authenticated staff admins can update rows for their own org
  (or any org if super_admin / can_access_all_countries)

### DELETE
- authenticated staff admins can delete rows for their own org
  (or any org if super_admin / can_access_all_countries)

## Helper Function
`is_website_content_admin(org_id text)` — returns true if the current user
is a super_admin, has can_access_all_countries, or belongs to the given org_id.

## Notes
- Public (anon) can only read visible rows — no cross-org leakage.
- Country Directors can only modify their own org's content.
- Super Admins retain full access.
- Existing policies are dropped first to ensure idempotency.
*/

-- Helper function: can the current user manage content for the given org?
CREATE OR REPLACE FUNCTION public.is_website_content_admin(target_org_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = auth.uid()
      AND up.is_active = true
      AND up.role IN ('editor', 'country_director', 'super_admin', 'youth_leader')
      AND (
        up.role = 'super_admin'
        OR up.can_access_all_countries = true
        OR up.organization_id = target_org_id
      )
  );
$$;

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated can read all content" ON website_content;
DROP POLICY IF EXISTS "Public can read visible content" ON website_content;
DROP POLICY IF EXISTS "staff_delete_website_content" ON website_content;
DROP POLICY IF EXISTS "staff_insert_website_content" ON website_content;
DROP POLICY IF EXISTS "staff_update_website_content" ON website_content;

-- SELECT: public can read visible rows, admins can read their org's rows
CREATE POLICY "public_read_visible_website_content"
ON website_content FOR SELECT
TO anon, authenticated
USING (
  visible = true
  OR (
    auth.uid() IS NOT NULL
    AND is_website_content_admin(organization_id)
  )
);

-- INSERT: admins can insert rows for their own org
CREATE POLICY "staff_insert_own_org_website_content"
ON website_content FOR INSERT
TO authenticated
WITH CHECK (
  is_website_content_admin(organization_id)
);

-- UPDATE: admins can update rows for their own org
CREATE POLICY "staff_update_own_org_website_content"
ON website_content FOR UPDATE
TO authenticated
USING (
  is_website_content_admin(organization_id)
)
WITH CHECK (
  is_website_content_admin(organization_id)
);

-- DELETE: admins can delete rows for their own org
CREATE POLICY "staff_delete_own_org_website_content"
ON website_content FOR DELETE
TO authenticated
USING (
  is_website_content_admin(organization_id)
);