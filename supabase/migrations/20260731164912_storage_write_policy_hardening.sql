/*
  # Restrict storage writes to signed-in staff

  1. Security
    - Anonymous visitors could upload to and delete from the images, videos,
      covers and partners buckets. Write access now requires a signed-in account.
    - Anonymous deletion of Help Wall photos is removed; anonymous upload is kept
      because the public Help Wall share form needs it.
    - The catch-all "Temporary allow uploads" policy (any bucket, always true)
      is removed.
    - SVG is no longer an accepted partner logo type: an SVG served from a public
      bucket can carry script that runs on the site's own origin.
*/

-- images -----------------------------------------------------------------------
DROP POLICY IF EXISTS "Anon upload to images bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anon delete from images bucket" ON storage.objects;

CREATE POLICY "Staff upload to images bucket"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'images');

CREATE POLICY "Staff delete from images bucket"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'images');

CREATE POLICY "Staff update images bucket"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'images') WITH CHECK (bucket_id = 'images');

-- videos -----------------------------------------------------------------------
DROP POLICY IF EXISTS "Anon upload to videos bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anon delete from videos bucket" ON storage.objects;

CREATE POLICY "Staff upload to videos bucket"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'videos');

CREATE POLICY "Staff delete from videos bucket"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'videos');

-- covers -----------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated upload to covers" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update covers" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete covers" ON storage.objects;

CREATE POLICY "Staff upload to covers"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'covers');

CREATE POLICY "Staff update covers"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'covers') WITH CHECK (bucket_id = 'covers');

CREATE POLICY "Staff delete covers"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'covers');

-- partners ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can upload partner logos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete partner logos" ON storage.objects;

CREATE POLICY "Staff upload partner logos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'partners');

CREATE POLICY "Staff delete partner logos"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'partners');

-- helpwall ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone delete helpwall" ON storage.objects;

CREATE POLICY "Staff delete helpwall"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'helpwall');

-- catch-all --------------------------------------------------------------------
DROP POLICY IF EXISTS "Temporary allow uploads" ON storage.objects;

-- bucket mime allow-lists ------------------------------------------------------
UPDATE storage.buckets
SET allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
WHERE id = 'partners';
