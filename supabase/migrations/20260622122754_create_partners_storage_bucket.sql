-- Create partners storage bucket for logo uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'partners',
  'partners',
  true,
  5242880,
  ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

-- Allow anon to upload/read/delete in partners bucket
CREATE POLICY "Public can read partner logos"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'partners');

CREATE POLICY "Anyone can upload partner logos"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'partners');

CREATE POLICY "Anyone can delete partner logos"
  ON storage.objects FOR DELETE
  TO anon, authenticated
  USING (bucket_id = 'partners');
