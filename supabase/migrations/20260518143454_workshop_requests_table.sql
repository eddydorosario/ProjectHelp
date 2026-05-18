/*
  # Workshop Requests Table

  Creates the `workshop_requests` table to store all incoming workshop aanvragen.

  1. New Table: `workshop_requests`
     - id (uuid, primary key)
     - created_at (timestamptz)
     - school (text) — school or organisation name
     - contactpersoon (text) — contact person name
     - email (text) — contact email
     - telefoon (text, nullable) — phone number
     - stad (text, nullable) — city
     - onderwerp (text, nullable) — workshop topic
     - leeftijdsgroep (text, nullable) — age group
     - bericht (text, nullable) — additional message
     - preferred_date (text, nullable) — preferred date string
     - status (text) — 'nieuw' | 'beantwoord' | 'ingepland' | 'afgerond'
     - admin_notes (text, nullable) — internal admin notes

  2. Security
     - RLS enabled
     - Anyone (anon) can INSERT new requests
     - Only authenticated users can SELECT, UPDATE, DELETE
*/

CREATE TABLE IF NOT EXISTS workshop_requests (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at     timestamptz DEFAULT now(),
  school         text NOT NULL,
  contactpersoon text NOT NULL,
  email          text NOT NULL,
  telefoon       text,
  stad           text,
  onderwerp      text,
  leeftijdsgroep text,
  bericht        text,
  preferred_date text,
  status         text NOT NULL DEFAULT 'nieuw',
  admin_notes    text
);

ALTER TABLE workshop_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a workshop request"
  ON workshop_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view workshop requests"
  ON workshop_requests FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update workshop requests"
  ON workshop_requests FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete workshop requests"
  ON workshop_requests FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_workshop_requests_status ON workshop_requests (status);
CREATE INDEX IF NOT EXISTS idx_workshop_requests_created_at ON workshop_requests (created_at DESC);
