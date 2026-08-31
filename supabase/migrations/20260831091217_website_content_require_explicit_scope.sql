/*
# Require explicit website_content ownership on new rows

Existing rows are already backfilled. Remove the temporary migration defaults
so future inserts cannot silently become Netherlands content.
*/
ALTER TABLE website_content
  ALTER COLUMN country DROP DEFAULT,
  ALTER COLUMN organization_id DROP DEFAULT;