/*
  # Add full workshop fields

  1. Changes to `workshops` table
    - `short_description` (text) — used on cards and listings
    - `full_description` (text) — rich body text for detail page
    - `partner_name` (text) — partner organisation shown on detail page
    - `cta_text` (text) — call-to-action button label (default: "Workshop aanvragen")
    - `cta_link` (text) — call-to-action URL or mailto
    - Ensure `video_url` column exists (was added in earlier migration)

  2. Notes
    - All additions use IF NOT EXISTS to be safe
    - Existing rows unaffected; new columns are nullable
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workshops' AND column_name = 'short_description') THEN
    ALTER TABLE workshops ADD COLUMN short_description text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workshops' AND column_name = 'full_description') THEN
    ALTER TABLE workshops ADD COLUMN full_description text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workshops' AND column_name = 'partner_name') THEN
    ALTER TABLE workshops ADD COLUMN partner_name text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workshops' AND column_name = 'cta_text') THEN
    ALTER TABLE workshops ADD COLUMN cta_text text DEFAULT 'Workshop aanvragen';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workshops' AND column_name = 'cta_link') THEN
    ALTER TABLE workshops ADD COLUMN cta_link text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workshops' AND column_name = 'video_url') THEN
    ALTER TABLE workshops ADD COLUMN video_url text DEFAULT '';
  END IF;
END $$;
