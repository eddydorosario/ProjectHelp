INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'helpwall',
  'helpwall',
  true,
  8388608,
  ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read helpwall"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'helpwall');

CREATE POLICY "Anyone upload helpwall"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'helpwall');

CREATE POLICY "Anyone delete helpwall"
  ON storage.objects FOR DELETE
  TO anon, authenticated
  USING (bucket_id = 'helpwall');
