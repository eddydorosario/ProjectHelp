/*
# Winterjassenactie — Database Tables

## Purpose
A winter coat donation campaign for Project HELP. Public visitors pledge winter jackets
for boys aged 15-18, admins track received jackets at collection locations.

## New Tables

1. `winter_coat_locations` — collection/drop-off locations
   - `id` (uuid PK)
   - `name` (text) — e.g. "Amsterdam-West"
   - `street` (text) — street + house number
   - `postal_code` (text)
   - `city` (text)
   - `is_active` (boolean, default true)
   - `internal_note` (text, nullable)
   - `sort_order` (int, default 0)
   - `created_at`, `updated_at` (timestamptz)

2. `winter_coat_donations` — individual donation pledges
   - `id` (uuid PK)
   - `name` (text) — donor name
   - `email` (text) — donor email
   - `phone` (text, nullable) — optional phone
   - `quantity_pledged` (int) — how many jackets pledged
   - `sizes` (text[]) — selected sizes (S, M, L, XL, XXL, etc.)
   - `location_id` (uuid FK → winter_coat_locations)
   - `confirmed_condition` (boolean) — donor confirmed jackets are clean/good condition
   - `status` (text) — 'pledged' | 'received' | 'cancelled'
   - `quantity_received` (int, default 0) — how many actually received
   - `received_at` (timestamptz, nullable) — when received was confirmed
   - `internal_note` (text, nullable) — admin-only note
   - `created_at`, `updated_at` (timestamptz)

3. `winter_coat_settings` — campaign settings (single row)
   - `id` (int PK, always 1)
   - `goal` (int, default 50) — target number of jackets
   - `accept_new_pledges_after_goal` (boolean, default true)
   - `created_at`, `updated_at` (timestamptz)

## Security (RLS)

- `winter_coat_locations`: admins full CRUD; anon/authenticated can SELECT only active locations
- `winter_coat_donations`: admins full CRUD; anon/authenticated can INSERT only (cannot read any donations)
- `winter_coat_settings`: admins full CRUD; anon/authenticated can SELECT only

Admin detection reuses the existing `is_admin()` function from the workshop_forms migration.
*/

-- =====================================================================
-- TABLE: winter_coat_locations
-- =====================================================================
CREATE TABLE IF NOT EXISTS winter_coat_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  street text NOT NULL,
  postal_code text NOT NULL,
  city text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  internal_note text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE winter_coat_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_crud_winter_locations" ON winter_coat_locations;
CREATE POLICY "admin_crud_winter_locations" ON winter_coat_locations
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "public_read_active_winter_locations" ON winter_coat_locations;
CREATE POLICY "public_read_active_winter_locations" ON winter_coat_locations
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

-- =====================================================================
-- TABLE: winter_coat_donations
-- =====================================================================
CREATE TABLE IF NOT EXISTS winter_coat_donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  quantity_pledged int NOT NULL DEFAULT 1 CHECK (quantity_pledged >= 1),
  sizes text[] NOT NULL DEFAULT '{}',
  location_id uuid NOT NULL REFERENCES winter_coat_locations(id) ON DELETE RESTRICT,
  confirmed_condition boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pledged' CHECK (status IN ('pledged','received','cancelled')),
  quantity_received int NOT NULL DEFAULT 0 CHECK (quantity_received >= 0),
  received_at timestamptz,
  internal_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_wcd_location_id ON winter_coat_donations(location_id);
CREATE INDEX IF NOT EXISTS idx_wcd_status ON winter_coat_donations(status);

ALTER TABLE winter_coat_donations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_crud_winter_donations" ON winter_coat_donations;
CREATE POLICY "admin_crud_winter_donations" ON winter_coat_donations
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "public_insert_winter_donations" ON winter_coat_donations;
CREATE POLICY "public_insert_winter_donations" ON winter_coat_donations
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- =====================================================================
-- TABLE: winter_coat_settings
-- =====================================================================
CREATE TABLE IF NOT EXISTS winter_coat_settings (
  id int PRIMARY KEY DEFAULT 1,
  goal int NOT NULL DEFAULT 50,
  accept_new_pledges_after_goal boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT single_row CHECK (id = 1)
);

ALTER TABLE winter_coat_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_crud_winter_settings" ON winter_coat_settings;
CREATE POLICY "admin_crud_winter_settings" ON winter_coat_settings
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "public_read_winter_settings" ON winter_coat_settings;
CREATE POLICY "public_read_winter_settings" ON winter_coat_settings
  FOR SELECT TO anon, authenticated
  USING (true);

-- =====================================================================
-- SEED: default settings row
-- =====================================================================
INSERT INTO winter_coat_settings (id, goal, accept_new_pledges_after_goal)
VALUES (1, 50, true)
ON CONFLICT (id) DO NOTHING;

-- =====================================================================
-- SEED: a few sample locations (admins can edit/deactivate later)
-- =====================================================================
INSERT INTO winter_coat_locations (name, street, postal_code, city, is_active, sort_order)
SELECT * FROM (VALUES
  ('Amsterdam-West', 'Postjeskade 23H', '1057 ZN', 'Amsterdam', true, 1),
  ('Den Haag', 'Amsterdamseweg 10', '2587 AC', 'Den Haag', true, 2),
  ('Eindhoven', 'Stratumseind 100', '5611 CC', 'Eindhoven', true, 3)
) AS v(name, street, postal_code, city, is_active, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM winter_coat_locations);
