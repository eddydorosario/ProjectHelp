/*
  # Language Settings Table

  Controls per-language activation and coming-soon mode for the admin.

  1. New Table: `language_settings`
     - locale (text, primary key) — 'nl' | 'en' | 'pt'
     - label (text) — display name
     - enabled (boolean) — is this language active at all
     - coming_soon_mode (boolean) — show coming-soon overlay instead of translated page
     - updated_at (timestamptz)

  2. Seed default rows for nl, en, pt
     - nl: enabled=true, coming_soon_mode=false (default language)
     - en: enabled=true, coming_soon_mode=true
     - pt: enabled=true, coming_soon_mode=true

  3. Security
     - RLS enabled
     - anon SELECT allowed
     - authenticated full CRUD
*/

CREATE TABLE IF NOT EXISTS language_settings (
  locale           text PRIMARY KEY,
  label            text NOT NULL DEFAULT '',
  enabled          boolean NOT NULL DEFAULT true,
  coming_soon_mode boolean NOT NULL DEFAULT false,
  updated_at       timestamptz DEFAULT now()
);

ALTER TABLE language_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read language settings"
  ON language_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can update language settings"
  ON language_settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can insert language settings"
  ON language_settings FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Seed default rows
INSERT INTO language_settings (locale, label, enabled, coming_soon_mode) VALUES
  ('nl', 'Nederlands',  true,  false),
  ('en', 'English',     true,  true),
  ('pt', 'Português',   true,  true)
ON CONFLICT (locale) DO NOTHING;

-- Auto-update timestamp
CREATE OR REPLACE FUNCTION update_language_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS language_settings_updated_at ON language_settings;
CREATE TRIGGER language_settings_updated_at
  BEFORE UPDATE ON language_settings
  FOR EACH ROW EXECUTE FUNCTION update_language_settings_updated_at();
