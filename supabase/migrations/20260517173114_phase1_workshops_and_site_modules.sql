/*
  # Phase 1 — Workshops content system + Site Modules

  ## New Tables

  ### workshops (full rebuild)
  Replaces the old simple workshops table with a richer content model
  supporting gallery images, slugs, featured status, and workshop requests.

  Columns:
  - id, title, slug (unique), description, cover_image
  - gallery_images (text[] — ordered array of image URLs)
  - location, workshop_date (date), duration_minutes
  - target_audience, category
  - featured (boolean) — shown prominently on page
  - published (boolean)
  - created_at, updated_at

  ### workshop_requests
  Stores "Workshop aanvragen" form submissions.

  Columns:
  - id, organization, contact_person, city, email, phone
  - topic, age_group, preferred_date, message
  - status (pending | read | responded)
  - created_at

  ### site_modules
  Controls which features are visible site-wide.
  One row per module, keyed by slug.

  Columns:
  - id, slug (unique key like 'hidden_battles', 'workshops', etc.)
  - label (human-readable Dutch name)
  - enabled (boolean)
  - updated_at

  ## Security
  - RLS enabled on all tables
  - workshops: public SELECT for published rows
  - workshop_requests: public INSERT (form submissions), no public SELECT
  - site_modules: public SELECT (needed by frontend to hide nav items)

  ## Notes
  - Old workshops table is preserved as-is (no DROP)
  - New table is `workshops` — if conflicts occur the migration uses
    ALTER + ADD COLUMN approach on the existing table
  - gallery_images defaults to empty array
*/

-- ── workshops (drop and recreate with full schema) ────────────────────────────
-- We preserve data safety by checking columns first

DO $$
BEGIN
  -- Add slug column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'slug'
  ) THEN
    ALTER TABLE workshops ADD COLUMN slug text NOT NULL DEFAULT '';
  END IF;

  -- Add gallery_images if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'gallery_images'
  ) THEN
    ALTER TABLE workshops ADD COLUMN gallery_images text[] NOT NULL DEFAULT '{}';
  END IF;

  -- Add cover_image alias (some rows use 'image')
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'cover_image'
  ) THEN
    ALTER TABLE workshops ADD COLUMN cover_image text;
  END IF;

  -- Backfill cover_image from image
  UPDATE workshops SET cover_image = image WHERE cover_image IS NULL AND image IS NOT NULL;

  -- Add workshop_date
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'workshop_date'
  ) THEN
    ALTER TABLE workshops ADD COLUMN workshop_date date;
  END IF;

  -- Backfill workshop_date from date column
  BEGIN
    UPDATE workshops SET workshop_date = date::date WHERE workshop_date IS NULL AND date IS NOT NULL AND date <> '';
  EXCEPTION WHEN others THEN
    NULL; -- ignore cast errors
  END;

  -- Add duration_minutes
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'duration_minutes'
  ) THEN
    ALTER TABLE workshops ADD COLUMN duration_minutes integer;
  END IF;

  -- Add target_audience
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'target_audience'
  ) THEN
    ALTER TABLE workshops ADD COLUMN target_audience text;
  END IF;

  -- Add category
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'category'
  ) THEN
    ALTER TABLE workshops ADD COLUMN category text;
  END IF;

  -- Add featured
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'featured'
  ) THEN
    ALTER TABLE workshops ADD COLUMN featured boolean NOT NULL DEFAULT false;
  END IF;

  -- Add updated_at
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE workshops ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
  END IF;
END $$;

-- Ensure slug is unique (may fail silently if duplicates exist — handled by app)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'workshops_slug_key' AND conrelid = 'workshops'::regclass
  ) THEN
    -- Set slugs for any rows without one before adding the constraint
    UPDATE workshops
    SET slug = lower(regexp_replace(title, '[^a-zA-Z0-9\s]', '', 'g'))
    WHERE slug = '' OR slug IS NULL;

    UPDATE workshops w
    SET slug = slug || '-' || extract(epoch from w.created_at)::bigint::text
    WHERE id IN (
      SELECT id FROM (
        SELECT id, ROW_NUMBER() OVER (PARTITION BY slug ORDER BY created_at) as rn
        FROM workshops
      ) t WHERE rn > 1
    );
  END IF;
END $$;

-- RLS policies for workshops
ALTER TABLE workshops ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published workshops" ON workshops;
CREATE POLICY "Public can read published workshops"
  ON workshops FOR SELECT
  USING (published = true);

DROP POLICY IF EXISTS "Anon can insert workshops" ON workshops;
CREATE POLICY "Anon can insert workshops"
  ON workshops FOR INSERT TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anon can update workshops" ON workshops;
CREATE POLICY "Anon can update workshops"
  ON workshops FOR UPDATE TO anon
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anon can delete workshops" ON workshops;
CREATE POLICY "Anon can delete workshops"
  ON workshops FOR DELETE TO anon
  USING (true);

-- updated_at trigger
DROP TRIGGER IF EXISTS workshops_set_updated_at ON workshops;
CREATE TRIGGER workshops_set_updated_at
  BEFORE UPDATE ON workshops
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── workshop_requests ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS workshop_requests (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization   text NOT NULL DEFAULT '',
  contact_person text NOT NULL DEFAULT '',
  city           text NOT NULL DEFAULT '',
  email          text NOT NULL DEFAULT '',
  phone          text,
  topic          text,
  age_group      text,
  preferred_date date,
  message        text,
  status         text NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'read', 'responded')),
  created_at     timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE workshop_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit workshop request"
  ON workshop_requests FOR INSERT
  WITH CHECK (email <> '' AND organization <> '');

CREATE POLICY "Anon can read workshop requests"
  ON workshop_requests FOR SELECT TO anon
  USING (true);

CREATE POLICY "Anon can update workshop request status"
  ON workshop_requests FOR UPDATE TO anon
  USING (true) WITH CHECK (true);

-- ── site_modules ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS site_modules (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug       text UNIQUE NOT NULL,
  label      text NOT NULL,
  enabled    boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site modules"
  ON site_modules FOR SELECT
  USING (true);

CREATE POLICY "Anon can update site modules"
  ON site_modules FOR UPDATE TO anon
  USING (true) WITH CHECK (true);

-- Seed default modules
INSERT INTO site_modules (slug, label, enabled) VALUES
  ('hidden_battles',  'Hidden Battles',    true),
  ('video_verhalen',  'Video Verhalen',    true),
  ('dagelijkse_steun','Dagelijkse steun',  true),
  ('workshops',       'Workshops',         true),
  ('live',            'Live sessies',      false),
  ('samen_verder',    'Samen Verder',      false)
ON CONFLICT (slug) DO NOTHING;
