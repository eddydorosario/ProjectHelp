/*
  # Events & Workshop System

  ## New Tables

  ### events
  Public events/workshops that visitors can browse and reserve spots for.
  - Full content fields: title, slug, description, cover_image
  - Location: city, location_name, location_address, google_maps_url
  - Timing: start_date, end_date
  - Capacity: max_participants (null = unlimited)
  - Control flags: reservations_enabled, featured, published
  - Optional post-event media: gallery_images (jsonb array of URLs), video_url

  ### event_registrations
  One row per reservation. Email is unique per event to prevent duplicates.
  - Links to events via event_id (FK)
  - Personal info: full_name, email, phone (optional)
  - Status: 'pending' | 'confirmed' | 'cancelled'
  - Source metadata: created_at, notes

  ## Security
  - RLS on both tables
  - Public can SELECT published events
  - Public can INSERT registrations (with duplicate guard)
  - Authenticated (admin) can do everything
*/

-- ── events ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS events (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title                text NOT NULL DEFAULT '',
  slug                 text UNIQUE NOT NULL DEFAULT '',
  description          text,
  short_description    text,
  cover_image          text,
  city                 text,
  location_name        text,
  location_address     text,
  google_maps_url      text,
  start_date           timestamptz,
  end_date             timestamptz,
  max_participants     integer,
  reservations_enabled boolean NOT NULL DEFAULT true,
  featured             boolean NOT NULL DEFAULT false,
  published            boolean NOT NULL DEFAULT false,
  gallery_images       jsonb NOT NULL DEFAULT '[]',
  video_url            text,
  created_at           timestamptz DEFAULT now(),
  updated_at           timestamptz DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read published events"
  ON events FOR SELECT
  TO anon, authenticated
  USING (published = true);

CREATE POLICY "Authenticated can insert events"
  ON events FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated can update events"
  ON events FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated can delete events"
  ON events FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_events_slug ON events (slug);
CREATE INDEX IF NOT EXISTS idx_events_start_date ON events (start_date);
CREATE INDEX IF NOT EXISTS idx_events_published ON events (published);
CREATE INDEX IF NOT EXISTS idx_events_featured ON events (featured);

-- ── event_registrations ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS event_registrations (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id   uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  full_name  text NOT NULL DEFAULT '',
  email      text NOT NULL DEFAULT '',
  phone      text,
  status     text NOT NULL DEFAULT 'confirmed',
  notes      text,
  created_at timestamptz DEFAULT now(),
  UNIQUE (event_id, email)
);

ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can register for events"
  ON event_registrations FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated can read registrations"
  ON event_registrations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can update registrations"
  ON event_registrations FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated can delete registrations"
  ON event_registrations FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_event_registrations_event_id ON event_registrations (event_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_email ON event_registrations (email);
CREATE INDEX IF NOT EXISTS idx_event_registrations_status ON event_registrations (status);
