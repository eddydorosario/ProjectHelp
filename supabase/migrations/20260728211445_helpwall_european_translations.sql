/*
# Help Wall: European data structure + translations table

## Summary
Adds columns to help_wall_posts to track the original language, country, and
city of each message — supporting the multi-country European rollout. Also
creates a help_wall_translations table to store translated messages per
language, enabling the Help Wall to display messages in the visitor's
language while preserving the original.

## New columns on help_wall_posts
- original_language (text, nullable) — ISO code of the original language
  (e.g. 'nl', 'en', 'fr', 'de', 'es', 'pt')
- country_code (text, nullable) — ISO 3166-1 alpha-2 country code
  (e.g. 'NL', 'BE', 'DE', 'FR', 'ES', 'PT', 'GB')
- city (text, nullable) — city name in the original language

## New table: help_wall_translations
- id (uuid, primary key)
- post_id (uuid, foreign key to help_wall_posts, ON DELETE CASCADE)
- language_code (text, not null) — ISO language code of the translation
- translated_message (text, not null) — the translated message text
- provider (text, nullable) — translation provider (e.g. 'manual', 'deepl', 'google')
- created_at (timestamptz, default now())
- updated_at (timestamptz, default now())
- Unique constraint on (post_id, language_code) — one translation per language per post

## Security
- RLS enabled on help_wall_translations
- SELECT: anon + authenticated can read all translations (public content)
- INSERT/UPDATE/DELETE: authenticated only (admin manages translations)
*/

-- 1. Add European data columns to help_wall_posts
ALTER TABLE help_wall_posts
  ADD COLUMN IF NOT EXISTS original_language text,
  ADD COLUMN IF NOT EXISTS country_code text,
  ADD COLUMN IF NOT EXISTS city text;

-- 2. Create translations table
CREATE TABLE IF NOT EXISTS help_wall_translations (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id            uuid NOT NULL REFERENCES help_wall_posts(id) ON DELETE CASCADE,
  language_code      text NOT NULL,
  translated_message text NOT NULL,
  provider           text,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE help_wall_translations ENABLE ROW LEVEL SECURITY;

-- Unique constraint: one translation per language per post
CREATE UNIQUE INDEX IF NOT EXISTS help_wall_translations_post_lang_unique
  ON help_wall_translations (post_id, language_code);

-- 3. RLS policies for translations
DROP POLICY IF EXISTS "select_help_wall_translations" ON help_wall_translations;
CREATE POLICY "select_help_wall_translations" ON help_wall_translations FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_help_wall_translations" ON help_wall_translations;
CREATE POLICY "insert_help_wall_translations" ON help_wall_translations FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_help_wall_translations" ON help_wall_translations;
CREATE POLICY "update_help_wall_translations" ON help_wall_translations FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_help_wall_translations" ON help_wall_translations;
CREATE POLICY "delete_help_wall_translations" ON help_wall_translations FOR DELETE
  TO authenticated USING (true);

-- 4. Auto-update updated_at on translation changes
CREATE OR REPLACE FUNCTION trigger_update_help_wall_translations_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS help_wall_translations_updated_at ON help_wall_translations;
CREATE TRIGGER help_wall_translations_updated_at
  BEFORE UPDATE ON help_wall_translations
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_help_wall_translations_updated_at();
