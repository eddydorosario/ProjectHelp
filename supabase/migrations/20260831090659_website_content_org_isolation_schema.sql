/*
# Website Content Organization Isolation — Schema + Backfill

## Step 1: Add country and organization_id columns
*/
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'website_content'
      AND column_name = 'country'
  ) THEN
    ALTER TABLE website_content ADD COLUMN country text NOT NULL DEFAULT 'NL';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'website_content'
      AND column_name = 'organization_id'
  ) THEN
    ALTER TABLE website_content ADD COLUMN organization_id text NOT NULL DEFAULT 'project-help-nl';
  END IF;
END $$;

/* Step 2: Backfill all existing rows as Netherlands */
UPDATE website_content
SET country = 'NL', organization_id = 'project-help-nl'
WHERE organization_id = 'project-help-nl' OR organization_id IS NULL;

/* Step 3: Unique constraint — one row per (section_key, organization_id) */
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'website_content_section_key_org_uniq'
  ) THEN
    ALTER TABLE website_content
    ADD CONSTRAINT website_content_section_key_org_uniq
    UNIQUE (section_key, organization_id);
  END IF;
END $$;

/* Step 4: Index for org-scoped queries */
CREATE INDEX IF NOT EXISTS idx_website_content_org_section
ON website_content (organization_id, section_key);