/*
  # Storage bucket RLS policies
  Allow public read and anon write/delete on videos and images buckets.
*/

-- Videos bucket policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read videos bucket'
  ) THEN
    CREATE POLICY "Public read videos bucket"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'videos');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Anon upload to videos bucket'
  ) THEN
    CREATE POLICY "Anon upload to videos bucket"
      ON storage.objects FOR INSERT TO anon
      WITH CHECK (bucket_id = 'videos');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Anon delete from videos bucket'
  ) THEN
    CREATE POLICY "Anon delete from videos bucket"
      ON storage.objects FOR DELETE TO anon
      USING (bucket_id = 'videos');
  END IF;
END $$;

-- Images bucket policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public read images bucket'
  ) THEN
    CREATE POLICY "Public read images bucket"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'images');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Anon upload to images bucket'
  ) THEN
    CREATE POLICY "Anon upload to images bucket"
      ON storage.objects FOR INSERT TO anon
      WITH CHECK (bucket_id = 'images');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Anon delete from images bucket'
  ) THEN
    CREATE POLICY "Anon delete from images bucket"
      ON storage.objects FOR DELETE TO anon
      USING (bucket_id = 'images');
  END IF;
END $$;
