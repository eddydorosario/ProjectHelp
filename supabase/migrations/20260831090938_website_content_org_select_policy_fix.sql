/*
# Fix website_content SELECT policy scoping

Authenticated staff users must not receive visible rows from other
organizations. Anonymous public users may still read visible content.
*/
DROP POLICY IF EXISTS "public_read_visible_website_content" ON website_content;

CREATE POLICY "public_read_visible_website_content"
ON website_content FOR SELECT
TO anon
USING (visible = true);

CREATE POLICY "staff_read_own_org_website_content"
ON website_content FOR SELECT
TO authenticated
USING (is_website_content_admin(organization_id));