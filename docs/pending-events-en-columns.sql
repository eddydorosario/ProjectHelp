-- pending migration: events English/Portuguese columns
-- to be applied via apply_migration tool when available
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='title_en') THEN
    ALTER TABLE events ADD COLUMN title_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='title_pt') THEN
    ALTER TABLE events ADD COLUMN title_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='short_description_en') THEN
    ALTER TABLE events ADD COLUMN short_description_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='short_description_pt') THEN
    ALTER TABLE events ADD COLUMN short_description_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='description_en') THEN
    ALTER TABLE events ADD COLUMN description_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='description_pt') THEN
    ALTER TABLE events ADD COLUMN description_pt text;
  END IF;
END $$;
