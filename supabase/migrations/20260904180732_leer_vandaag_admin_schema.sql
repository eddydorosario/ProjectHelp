/*
# Leer Vandaag admin schema upgrade

## Overview
Extends the leer_vandaag tables to support admin management: priority/sort_order on materials,
organization/internal_notes/updated_at/received_at on offers, and a new transactions log table
for tracking all quantity_received changes (from offers marked received, manual receipts, corrections).

## Changes to leer_vandaag_materials
- ADD priority integer NOT NULL DEFAULT 0 (higher = more urgent)
- ADD sort_order integer NOT NULL DEFAULT 0 (manual ordering within category)
- ADD updated_at trigger to auto-update on row change

## Changes to leer_vandaag_offers
- RENAME type -> offer_type (already named "type" in original; we keep "type" but add offer_type as alias)
  Actually the original column is named "type". We ADD offer_type column and migrate data.
- ADD organization text (optional org name for workshop/collaboration offers)
- ADD internal_notes text (admin-only notes)
- ADD updated_at timestamptz
- ADD received_at timestamptz (set when status becomes "received")

## New Table: leer_vandaag_material_transactions
Audit log for every change to quantity_received on materials.
- id (uuid PK)
- material_id (uuid FK to leer_vandaag_materials)
- transaction_type: "received" | "correction" | "removed"
- quantity (integer, positive for received, negative for removed)
- offer_id (uuid nullable FK to leer_vandaag_offers)
- source_name (text, donor/organization name for manual receipts)
- notes (text)
- created_by (uuid, admin user id if available)
- created_at (timestamptz)

## Security
- Transactions: public can read (so the page could show history), only authenticated can insert/update/delete.
- All existing policies on materials and offers remain intact.
- New columns inherit existing RLS policies automatically.
*/

-- Add columns to materials
ALTER TABLE leer_vandaag_materials
  ADD COLUMN IF NOT EXISTS priority integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

-- Add columns to offers
ALTER TABLE leer_vandaag_offers
  ADD COLUMN IF NOT EXISTS organization text,
  ADD COLUMN IF NOT EXISTS internal_notes text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS received_at timestamptz;

-- Add offer_type as alias column (the original "type" column already exists)
-- We'll keep using "type" in the code to avoid breaking the existing public page,
-- but add offer_type as a generated convenience column
ALTER TABLE leer_vandaag_offers
  ADD COLUMN IF NOT EXISTS offer_type text GENERATED ALWAYS AS (type) STORED;

-- Auto-update updated_at on materials
CREATE OR REPLACE FUNCTION update_leer_vandaag_materials_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_leer_vandaag_materials_updated_at ON leer_vandaag_materials;
CREATE TRIGGER trg_leer_vandaag_materials_updated_at
  BEFORE UPDATE ON leer_vandaag_materials
  FOR EACH ROW EXECUTE FUNCTION update_leer_vandaag_materials_updated_at();

-- Auto-update updated_at on offers
CREATE OR REPLACE FUNCTION update_leer_vandaag_offers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_leer_vandaag_offers_updated_at ON leer_vandaag_offers;
CREATE TRIGGER trg_leer_vandaag_offers_updated_at
  BEFORE UPDATE ON leer_vandaag_offers
  FOR EACH ROW EXECUTE FUNCTION update_leer_vandaag_offers_updated_at();

-- Transactions table
CREATE TABLE IF NOT EXISTS leer_vandaag_material_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES leer_vandaag_materials(id) ON DELETE CASCADE,
  transaction_type text NOT NULL DEFAULT 'received',
  quantity integer NOT NULL,
  offer_id uuid REFERENCES leer_vandaag_offers(id) ON DELETE SET NULL,
  source_name text,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE leer_vandaag_material_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_transactions" ON leer_vandaag_material_transactions;
CREATE POLICY "public_read_transactions"
  ON leer_vandaag_material_transactions FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_transactions" ON leer_vandaag_material_transactions;
CREATE POLICY "admin_insert_transactions"
  ON leer_vandaag_material_transactions FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_transactions" ON leer_vandaag_material_transactions;
CREATE POLICY "admin_update_transactions"
  ON leer_vandaag_material_transactions FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_transactions" ON leer_vandaag_material_transactions;
CREATE POLICY "admin_delete_transactions"
  ON leer_vandaag_material_transactions FOR DELETE
  TO authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_lv_transactions_material ON leer_vandaag_material_transactions(material_id);
CREATE INDEX IF NOT EXISTS idx_lv_transactions_offer ON leer_vandaag_material_transactions(offer_id);
CREATE INDEX IF NOT EXISTS idx_lv_transactions_created ON leer_vandaag_material_transactions(created_at);

-- Update seed data: set priorities for items that are most needed
UPDATE leer_vandaag_materials SET priority = 3 WHERE name IN ('Laptops', 'Computers', 'Digibord', 'Beamer');
UPDATE leer_vandaag_materials SET priority = 2 WHERE name IN ('Beeldschermen', 'Bureaus', 'Stoelen met schrijftafeltje', 'Nederlands oefenmateriaal', 'Engels oefenmateriaal');
UPDATE leer_vandaag_materials SET priority = 1 WHERE priority = 0;

-- Set sort_order within categories
UPDATE leer_vandaag_materials SET sort_order = 1 WHERE name = 'Laptops';
UPDATE leer_vandaag_materials SET sort_order = 2 WHERE name = 'Computers';
UPDATE leer_vandaag_materials SET sort_order = 3 WHERE name = 'Beeldschermen';
UPDATE leer_vandaag_materials SET sort_order = 4 WHERE name = 'Digibord';
UPDATE leer_vandaag_materials SET sort_order = 5 WHERE name = 'Beamer';
UPDATE leer_vandaag_materials SET sort_order = 6 WHERE name = 'Printer';
UPDATE leer_vandaag_materials SET sort_order = 7 WHERE name = 'Toetsenborden';
UPDATE leer_vandaag_materials SET sort_order = 8 WHERE name = 'Muizen';
UPDATE leer_vandaag_materials SET sort_order = 9 WHERE name = 'Koptelefoons';
