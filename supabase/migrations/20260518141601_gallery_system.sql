/*
  # Gallery System

  ## Purpose
  Creates a full photo/video gallery CMS for Project HELP.
  Admins can organise media into albums with categories,
  cover images, and publication state.

  ## New Tables

  ### gallery_albums
  - id (uuid, pk)
  - title (text) — album name displayed publicly
  - slug (text, unique) — URL segment
  - description (text) — optional body text
  - cover_image (text) — URL of the cover image
  - category (text) — e.g. "Workshop", "Event", "Impact", "Community"
  - linked_workshop_id (uuid, nullable) — optional FK to workshops
  - is_featured (boolean) — show on landing highlights
  - published (boolean) — public visibility toggle
  - created_at (timestamptz)

  ### gallery_media
  - id (uuid, pk)
  - album_id (uuid, FK → gallery_albums)
  - type (text, 'image' | 'video')
  - title (text)
  - description (text)
  - file_url (text) — Supabase Storage public URL
  - thumbnail_url (text) — poster/thumb URL
  - alt_text (text) — for accessibility / SEO
  - sort_order (integer) — manual ordering within album
  - published (boolean)
  - created_at (timestamptz)

  ## Security
  - RLS enabled on both tables
  - Anon can SELECT published rows
  - Authenticated users get full CRUD
*/

-- ── gallery_albums ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS gallery_albums (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title               text NOT NULL DEFAULT '',
  slug                text UNIQUE NOT NULL DEFAULT '',
  description         text NOT NULL DEFAULT '',
  cover_image         text NOT NULL DEFAULT '',
  category            text NOT NULL DEFAULT '',
  linked_workshop_id  uuid REFERENCES workshops(id) ON DELETE SET NULL,
  is_featured         boolean NOT NULL DEFAULT false,
  published           boolean NOT NULL DEFAULT false,
  created_at          timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE gallery_albums ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon can read published albums"
  ON gallery_albums FOR SELECT
  TO anon
  USING (published = true);

CREATE POLICY "Authenticated can read all albums"
  ON gallery_albums FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can insert albums"
  ON gallery_albums FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated can update albums"
  ON gallery_albums FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated can delete albums"
  ON gallery_albums FOR DELETE
  TO authenticated
  USING (true);

-- ── gallery_media ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS gallery_media (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id        uuid NOT NULL REFERENCES gallery_albums(id) ON DELETE CASCADE,
  type            text NOT NULL DEFAULT 'image' CHECK (type IN ('image','video')),
  title           text NOT NULL DEFAULT '',
  description     text NOT NULL DEFAULT '',
  file_url        text NOT NULL DEFAULT '',
  thumbnail_url   text NOT NULL DEFAULT '',
  alt_text        text NOT NULL DEFAULT '',
  sort_order      integer NOT NULL DEFAULT 0,
  published       boolean NOT NULL DEFAULT true,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS gallery_media_album_id_idx ON gallery_media (album_id);
CREATE INDEX IF NOT EXISTS gallery_media_sort_order_idx ON gallery_media (album_id, sort_order);

ALTER TABLE gallery_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon can read published media"
  ON gallery_media FOR SELECT
  TO anon
  USING (published = true);

CREATE POLICY "Authenticated can read all media"
  ON gallery_media FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can insert media"
  ON gallery_media FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated can update media"
  ON gallery_media FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated can delete media"
  ON gallery_media FOR DELETE
  TO authenticated
  USING (true);

-- ── Add galerijen site module ─────────────────────────────────────────────────

INSERT INTO site_modules (slug, label, enabled)
VALUES ('galerijen', 'Galerijen', true)
ON CONFLICT (slug) DO NOTHING;
