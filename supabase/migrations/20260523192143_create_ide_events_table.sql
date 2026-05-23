/*
  # Create ide_events table

  ## Purpose
  Stores IDE Outreach Platform events managed through the IDE Admin panel.
  Replaces the hardcoded DEFAULT_EVENTS array in ide-admin-store.ts.

  ## New Table
  - `ide_events`
    - `id` (uuid, primary key, auto-generated)
    - `name` (text, required) — event display name, e.g. "MegaHelp 2026"
    - `city` (text, default '') — city where the event takes place
    - `glow_color` (text, default '#62acff') — accent/glow color hex
    - `active` (boolean, default true) — whether event is active/visible
    - `linked_backgrounds` (text[], default '{}') — array of background IDs
    - `created_at` (timestamptz, default now())

  ## Security
  - RLS enabled
  - Anon users can SELECT, INSERT, UPDATE, DELETE — the IDE admin panel
    is PIN-gated in the UI (matching the pattern of all other IDE admin
    data which uses localStorage). No auth tokens are used in IDE admin.
*/

CREATE TABLE IF NOT EXISTS ide_events (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                text NOT NULL DEFAULT '',
  city                text NOT NULL DEFAULT '',
  glow_color          text NOT NULL DEFAULT '#62acff',
  active              boolean NOT NULL DEFAULT true,
  linked_backgrounds  text[] NOT NULL DEFAULT '{}',
  created_at          timestamptz DEFAULT now()
);

ALTER TABLE ide_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "IDE admin can read events"
  ON ide_events FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "IDE admin can insert events"
  ON ide_events FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "IDE admin can update events"
  ON ide_events FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "IDE admin can delete events"
  ON ide_events FOR DELETE
  TO anon
  USING (true);
