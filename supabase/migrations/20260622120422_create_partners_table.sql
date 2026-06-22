CREATE TABLE IF NOT EXISTS partners (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  logo_url    text NOT NULL,
  website_url text,
  is_active   boolean NOT NULL DEFAULT true,
  sort_order  integer NOT NULL DEFAULT 0,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE partners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active partners"
  ON partners FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated can insert partners"
  ON partners FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated can update partners"
  ON partners FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated can delete partners"
  ON partners FOR DELETE
  TO anon, authenticated
  USING (true);
