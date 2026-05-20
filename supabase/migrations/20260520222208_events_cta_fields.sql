/*
  # Events CTA & Rich Text Fields

  Adds fields to support:
  1. External CTA button (cta_enabled, cta_text, cta_url)
     - Admin can point visitors to an external registration page, ticket shop, etc.
     - Replaces the need to paste raw URLs in description text.
  2. description is already text — we store HTML from the rich text editor in it.
     No schema change needed for rich text; we just change how the admin writes it.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'cta_enabled'
  ) THEN
    ALTER TABLE events ADD COLUMN cta_enabled boolean NOT NULL DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'cta_text'
  ) THEN
    ALTER TABLE events ADD COLUMN cta_text text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'cta_url'
  ) THEN
    ALTER TABLE events ADD COLUMN cta_url text;
  END IF;
END $$;
