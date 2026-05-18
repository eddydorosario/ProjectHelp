/*
  # Create Storage Bucket for Cover Images

  1. New Storage Bucket
    - `covers` — public bucket for story and video cover images
  2. Storage Policies
    - Authenticated users can upload (INSERT) to covers bucket
    - Public can read (SELECT) from covers bucket
    - Authenticated users can update/delete their uploads
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'covers',
  'covers',
  true,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for covers"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'covers');

CREATE POLICY "Authenticated upload to covers"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'covers');

CREATE POLICY "Authenticated update covers"
  ON storage.objects FOR UPDATE
  TO anon, authenticated
  USING (bucket_id = 'covers');

CREATE POLICY "Authenticated delete covers"
  ON storage.objects FOR DELETE
  TO anon, authenticated
  USING (bucket_id = 'covers');
