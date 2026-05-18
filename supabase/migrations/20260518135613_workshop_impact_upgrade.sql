/*
  # Workshop Impact Upgrade

  ## Summary
  Extends the existing `workshops` table with new fields to support full
  impact/event pages: city, workshop type, age group, participant counts,
  multiple partner names, impact quotes, impact results, and workshop stats.

  ## Changes to `workshops` table
  - `workshop_type` (text) — e.g. "Schoolworkshop", "Community event", "Training"
  - `city` (text) — city name for display purposes
  - `age_group` (text) — e.g. "12–18 jaar", "18–25 jaar"
  - `participants_count` (integer) — number of participants
  - `partner_names` (text[]) — array of partner organisation names
  - `impact_quote` (text) — pull quote / testimonial text
  - `impact_quote_author` (text) — attribution for the quote
  - `impact_result` (text) — short impact result statement
  - `stat_1_number` (text) — e.g. "250+"
  - `stat_1_label` (text) — e.g. "Deelnemers"
  - `stat_2_number` (text)
  - `stat_2_label` (text)
  - `stat_3_number` (text)
  - `stat_3_label` (text)

  ## Notes
  - All new columns are nullable with sensible defaults so existing rows are unaffected.
  - RLS policies already exist on the workshops table from previous migrations.
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='workshop_type') THEN
    ALTER TABLE workshops ADD COLUMN workshop_type text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='city') THEN
    ALTER TABLE workshops ADD COLUMN city text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='age_group') THEN
    ALTER TABLE workshops ADD COLUMN age_group text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='participants_count') THEN
    ALTER TABLE workshops ADD COLUMN participants_count integer;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='partner_names') THEN
    ALTER TABLE workshops ADD COLUMN partner_names text[] NOT NULL DEFAULT '{}';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='impact_quote') THEN
    ALTER TABLE workshops ADD COLUMN impact_quote text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='impact_quote_author') THEN
    ALTER TABLE workshops ADD COLUMN impact_quote_author text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='impact_result') THEN
    ALTER TABLE workshops ADD COLUMN impact_result text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='stat_1_number') THEN
    ALTER TABLE workshops ADD COLUMN stat_1_number text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='stat_1_label') THEN
    ALTER TABLE workshops ADD COLUMN stat_1_label text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='stat_2_number') THEN
    ALTER TABLE workshops ADD COLUMN stat_2_number text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='stat_2_label') THEN
    ALTER TABLE workshops ADD COLUMN stat_2_label text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='stat_3_number') THEN
    ALTER TABLE workshops ADD COLUMN stat_3_number text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='stat_3_label') THEN
    ALTER TABLE workshops ADD COLUMN stat_3_label text;
  END IF;
END $$;
