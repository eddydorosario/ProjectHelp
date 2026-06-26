-- Global OS Foundation: countries, organizations, user_profiles
-- Uses CREATE TABLE IF NOT EXISTS and ADD COLUMN IF NOT EXISTS to be safe on existing live data.

-- ─── countries ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS countries (
  code             text        PRIMARY KEY,
  name             text        NOT NULL,
  native_name      text,
  default_language text        NOT NULL,
  region           text,
  is_active        boolean     DEFAULT true,
  created_at       timestamptz DEFAULT now()
);

ALTER TABLE countries ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'countries' AND policyname = 'Anyone can read active countries') THEN
    CREATE POLICY "Anyone can read active countries"
      ON countries FOR SELECT
      TO anon, authenticated
      USING (is_active = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'countries' AND policyname = 'Authenticated can manage countries') THEN
    CREATE POLICY "Authenticated can manage countries"
      ON countries FOR ALL
      TO authenticated
      USING (true) WITH CHECK (true);
  END IF;
END $$;

-- ─── organizations ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS organizations (
  id            text        PRIMARY KEY,
  name          text        NOT NULL,
  country       text        REFERENCES countries(code),
  language      text,
  website_url   text,
  contact_email text,
  is_active     boolean     DEFAULT true,
  created_at    timestamptz DEFAULT now()
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'organizations' AND policyname = 'Anyone can read active organizations') THEN
    CREATE POLICY "Anyone can read active organizations"
      ON organizations FOR SELECT
      TO anon, authenticated
      USING (is_active = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'organizations' AND policyname = 'Authenticated can manage organizations') THEN
    CREATE POLICY "Authenticated can manage organizations"
      ON organizations FOR ALL
      TO authenticated
      USING (true) WITH CHECK (true);
  END IF;
END $$;

-- ─── user_profiles ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS user_profiles (
  id                    uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                 text,
  full_name             text,
  role                  text        DEFAULT 'viewer',
  country               text        DEFAULT 'NL',
  organization_id       text        DEFAULT 'project-help-nl',
  is_active             boolean     DEFAULT true,
  created_at            timestamptz DEFAULT now(),
  updated_at            timestamptz DEFAULT now(),
  auth_role             text        DEFAULT 'viewer',
  permissions           jsonb       DEFAULT '{}',
  can_access_all_countries boolean  DEFAULT false
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_profiles' AND policyname = 'Users can read own profile') THEN
    CREATE POLICY "Users can read own profile"
      ON user_profiles FOR SELECT
      TO authenticated
      USING (auth.uid() = id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_profiles' AND policyname = 'Users can update own profile') THEN
    CREATE POLICY "Users can update own profile"
      ON user_profiles FOR UPDATE
      TO authenticated
      USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
  END IF;
END $$;

-- ─── Seed: countries (upsert — preserves existing rows) ──────────────────────

INSERT INTO countries (code, name, native_name, default_language, region, is_active) VALUES
  ('NL', 'Netherlands',    'Nederland',           'nl', 'Europe', true),
  ('BE', 'Belgium',        'België / Belgique',   'nl', 'Europe', true),
  ('FR', 'France',         'France',              'fr', 'Europe', true),
  ('ES', 'Spain',          'España',              'es', 'Europe', true),
  ('PT', 'Portugal',       'Portugal',            'pt', 'Europe', true),
  ('DE', 'Germany',        'Deutschland',         'de', 'Europe', true),
  ('AT', 'Austria',        'Österreich',          'de', 'Europe', true),
  ('IT', 'Italy',          'Italia',              'it', 'Europe', true),
  ('DK', 'Denmark',        'Danmark',             'da', 'Europe', true),
  ('SE', 'Sweden',         'Sverige',             'sv', 'Europe', true),
  ('FI', 'Finland',        'Suomi',               'fi', 'Europe', true),
  ('IE', 'Ireland',        'Ireland',             'en', 'Europe', true),
  ('PL', 'Poland',         'Polska',              'pl', 'Europe', true),
  ('CZ', 'Czech Republic', 'Česko',               'cs', 'Europe', true),
  ('SK', 'Slovakia',       'Slovensko',           'sk', 'Europe', true),
  ('HU', 'Hungary',        'Magyarország',        'hu', 'Europe', true),
  ('RO', 'Romania',        'România',             'ro', 'Europe', true),
  ('BG', 'Bulgaria',       'България',            'bg', 'Europe', true),
  ('HR', 'Croatia',        'Hrvatska',            'hr', 'Europe', true),
  ('SI', 'Slovenia',       'Slovenija',           'sl', 'Europe', true),
  ('GR', 'Greece',         'Ελλάδα',              'el', 'Europe', true),
  ('CY', 'Cyprus',         'Κύπρος / Kıbrıs',     'el', 'Europe', true),
  ('MT', 'Malta',          'Malta',               'mt', 'Europe', true),
  ('LU', 'Luxembourg',     'Luxembourg',          'fr', 'Europe', true),
  ('EE', 'Estonia',        'Eesti',               'et', 'Europe', true),
  ('LV', 'Latvia',         'Latvija',             'lv', 'Europe', true),
  ('LT', 'Lithuania',      'Lietuva',             'lt', 'Europe', true),
  ('CV', 'Cape Verde',     'Cabo Verde',          'pt', 'Africa', true)
ON CONFLICT (code) DO UPDATE SET
  name             = EXCLUDED.name,
  native_name      = EXCLUDED.native_name,
  default_language = EXCLUDED.default_language,
  region           = EXCLUDED.region,
  is_active        = EXCLUDED.is_active;

-- ─── Seed: organizations (upsert — preserves existing rows) ──────────────────

INSERT INTO organizations (id, name, country, language, website_url, is_active) VALUES
  ('project-help-nl', 'Project HELP Netherlands', 'NL', 'nl', 'https://projecthelp.nl',      true),
  ('project-help-be', 'Project HELP Belgium',     'BE', 'nl', 'https://projecthelpeu.com/be', true),
  ('project-help-fr', 'Project HELP France',      'FR', 'fr', 'https://projecthelpeu.com/fr', true),
  ('project-help-es', 'Project HELP Spain',       'ES', 'es', 'https://projecthelpeu.com/es', true),
  ('project-help-pt', 'Project HELP Portugal',    'PT', 'pt', 'https://projecthelpeu.com/pt', true)
ON CONFLICT (id) DO UPDATE SET
  name        = EXCLUDED.name,
  country     = EXCLUDED.country,
  language    = EXCLUDED.language,
  website_url = EXCLUDED.website_url,
  is_active   = EXCLUDED.is_active;
