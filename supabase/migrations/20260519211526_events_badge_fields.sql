/*
  # Events Badge Fields

  Adds three optional fields used to render contextual badges on event cards
  and detail pages:

  - `event_type` (text) — e.g. 'workshop', 'event', 'training', 'webinar'
  - `price_cents` (integer) — price in euro cents; NULL or 0 = free
  - `age_group` (text) — e.g. '12+', '18+', 'Alle leeftijden'
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'event_type'
  ) THEN
    ALTER TABLE events ADD COLUMN event_type text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'price_cents'
  ) THEN
    ALTER TABLE events ADD COLUMN price_cents integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'events' AND column_name = 'age_group'
  ) THEN
    ALTER TABLE events ADD COLUMN age_group text;
  END IF;
END $$;
