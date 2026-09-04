/*
# Create Leer Vandaag tables

## Overview
Leer Vandaag is a new learning/development page on the Project HELP website.
It allows the public to see what materials are needed and offer to donate them.

## New Tables

### 1. leer_vandaag_materials
Stores the list of materials needed for the Leer Vandaag initiative.
- id (uuid, PK)
- name (text, not null) — e.g. "Laptops", "Tafels"
- category (text, not null) — "techniek", "meubilair", "lesmateriaal"
- description (text) — optional description
- quantity_needed (int, not null, default 0)
- quantity_received (int, not null, default 0) — only updated by admins when an offer is marked received
- image_url (text) — optional
- active (boolean, default true)
- created_at (timestamptz, default now)
- updated_at (timestamptz, default now)

### 2. leer_vandaag_offers
Stores offers from the public to donate materials, give workshops, or propose collaborations.
- id (uuid, PK)
- type (text, not null) — "material", "workshop", "collaboration", "other"
- name (text, not null) — contact name
- email (text, not null) — contact email
- phone (text) — optional phone
- material_id (uuid, FK to leer_vandaag_materials) — only for type = "material"
- quantity (int) — amount offered
- description (text) — what they're offering
- city (text) — where they are
- delivery_possible (boolean) — can they bring it?
- pickup_needed (boolean) — does Project HELP need to pick it up?
- image_url (text) — optional photo
- message (text) — free-text message
- status (text, not null, default "new") — "new", "contacted", "accepted", "received", "declined"
- created_at (timestamptz, default now)

## Security
- Both tables are public-readable (anon + authenticated) so the website can display materials without login.
- Public can INSERT into leer_vandaag_offers (submitting an offer form).
- Only authenticated admins can UPDATE both tables (marking offers received, updating quantities, managing materials).
- No public DELETE or UPDATE on materials.

## Seed Data
- 24 initial materials across 3 categories (techniek, meubilair, lesmateriaal) with sample quantity_received values to demonstrate progress bars.
*/

-- Materials table
CREATE TABLE IF NOT EXISTS leer_vandaag_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  description text,
  quantity_needed integer NOT NULL DEFAULT 0,
  quantity_received integer NOT NULL DEFAULT 0,
  image_url text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE leer_vandaag_materials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_materials" ON leer_vandaag_materials;
CREATE POLICY "public_read_materials"
  ON leer_vandaag_materials FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_materials" ON leer_vandaag_materials;
CREATE POLICY "admin_update_materials"
  ON leer_vandaag_materials FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_insert_materials" ON leer_vandaag_materials;
CREATE POLICY "admin_insert_materials"
  ON leer_vandaag_materials FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_materials" ON leer_vandaag_materials;
CREATE POLICY "admin_delete_materials"
  ON leer_vandaag_materials FOR DELETE
  TO authenticated USING (true);

-- Offers table
CREATE TABLE IF NOT EXISTS leer_vandaag_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'material',
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  material_id uuid REFERENCES leer_vandaag_materials(id) ON DELETE SET NULL,
  quantity integer,
  description text,
  city text,
  delivery_possible boolean DEFAULT false,
  pickup_needed boolean DEFAULT false,
  image_url text,
  message text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE leer_vandaag_offers ENABLE ROW LEVEL SECURITY;

-- Public can read offers (so the page could show community contributions if desired)
DROP POLICY IF EXISTS "public_read_offers" ON leer_vandaag_offers;
CREATE POLICY "public_read_offers"
  ON leer_vandaag_offers FOR SELECT
  TO anon, authenticated USING (true);

-- Public can submit offers (INSERT)
DROP POLICY IF EXISTS "public_insert_offers" ON leer_vandaag_offers;
CREATE POLICY "public_insert_offers"
  ON leer_vandaag_offers FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Admins can update offer status
DROP POLICY IF EXISTS "admin_update_offers" ON leer_vandaag_offers;
CREATE POLICY "admin_update_offers"
  ON leer_vandaag_offers FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

-- Admins can delete offers
DROP POLICY IF EXISTS "admin_delete_offers" ON leer_vandaag_offers;
CREATE POLICY "admin_delete_offers"
  ON leer_vandaag_offers FOR DELETE
  TO authenticated USING (true);

-- Index for category filtering
CREATE INDEX IF NOT EXISTS idx_leer_vandaag_materials_category ON leer_vandaag_materials(category);
CREATE INDEX IF NOT EXISTS idx_leer_vandaag_materials_active ON leer_vandaag_materials(active);
CREATE INDEX IF NOT EXISTS idx_leer_vandaag_offers_status ON leer_vandaag_offers(status);
CREATE INDEX IF NOT EXISTS idx_leer_vandaag_offers_material_id ON leer_vandaag_offers(material_id);

-- Seed data: techniek
INSERT INTO leer_vandaag_materials (name, category, quantity_needed, quantity_received) VALUES
  ('Laptops', 'techniek', 10, 3),
  ('Computers', 'techniek', 5, 0),
  ('Beeldschermen', 'techniek', 8, 2),
  ('Digibord', 'techniek', 1, 0),
  ('Beamer', 'techniek', 1, 0),
  ('Printer', 'techniek', 2, 1),
  ('Toetsenborden', 'techniek', 15, 5),
  ('Muizen', 'techniek', 15, 4),
  ('Koptelefoons', 'techniek', 20, 8)
ON CONFLICT DO NOTHING;

-- Seed data: meubilair
INSERT INTO leer_vandaag_materials (name, category, quantity_needed, quantity_received) VALUES
  ('Tafels', 'meubilair', 10, 4),
  ('Bureaus', 'meubilair', 6, 0),
  ('Stoelen', 'meubilair', 20, 12),
  ('Stoelen met schrijftafeltje', 'meubilair', 15, 0),
  ('Kasten', 'meubilair', 4, 1),
  ('Whiteboard', 'meubilair', 3, 1)
ON CONFLICT DO NOTHING;

-- Seed data: lesmateriaal
INSERT INTO leer_vandaag_materials (name, category, quantity_needed, quantity_received) VALUES
  ('Schriften', 'lesmateriaal', 50, 20),
  ('Papier', 'lesmateriaal', 30, 10),
  ('Pennen', 'lesmateriaal', 100, 35),
  ('Mappen', 'lesmateriaal', 40, 5),
  ('Nederlands oefenmateriaal', 'lesmateriaal', 15, 3),
  ('Engels oefenmateriaal', 'lesmateriaal', 15, 2),
  ('Educatief materiaal', 'lesmateriaal', 20, 6)
ON CONFLICT DO NOTHING;
