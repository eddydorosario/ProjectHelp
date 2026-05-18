/*
  # Language Waitlist Table

  Stores user signups for language notification when a translation goes live.

  1. New Table: `language_waitlist`
     - id (uuid, primary key)
     - created_at (timestamptz)
     - email (text) — subscriber email
     - language (text) — locale code: 'en' | 'pt'
     - page_url (text, nullable) — the page they were on when they signed up
     - notified (boolean) — has this user been notified when language went live
     - notified_at (timestamptz, nullable)
     - source (text) — 'coming_soon_overlay' or future sources

  2. Constraints
     - Unique on (email, language) — no duplicate signups per language

  3. Security
     - RLS enabled
     - anon/authenticated can INSERT
     - authenticated can SELECT, UPDATE, DELETE
*/

CREATE TABLE IF NOT EXISTS language_waitlist (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  timestamptz DEFAULT now(),
  email       text NOT NULL,
  language    text NOT NULL,
  page_url    text,
  notified    boolean NOT NULL DEFAULT false,
  notified_at timestamptz,
  source      text NOT NULL DEFAULT 'coming_soon_overlay',
  UNIQUE (email, language)
);

ALTER TABLE language_waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join the language waitlist"
  ON language_waitlist FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view waitlist"
  ON language_waitlist FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update waitlist"
  ON language_waitlist FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete waitlist entries"
  ON language_waitlist FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_language_waitlist_language ON language_waitlist (language);
CREATE INDEX IF NOT EXISTS idx_language_waitlist_created_at ON language_waitlist (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_language_waitlist_email ON language_waitlist (email);
