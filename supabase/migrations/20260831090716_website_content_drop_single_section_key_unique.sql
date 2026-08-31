/*
# Drop single-column unique constraint on website_content.section_key

The original table had UNIQUE(section_key) which prevents multiple orgs from
having rows with the same section_key. We now use UNIQUE(section_key, organization_id)
instead, so the single-column constraint must be dropped.
*/
ALTER TABLE website_content DROP CONSTRAINT IF EXISTS website_content_section_key_key;