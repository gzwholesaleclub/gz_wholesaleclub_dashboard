

-- INSERT INTO pickup_locations (name, address)
-- VALUES ('Test Branch', 'Test Address');

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- Allow admins to upload files to images bucket
CREATE POLICY "Admins can upload images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'images' 
    AND is_admin()
  );

-- Allow admins to view files in images bucket
CREATE POLICY "Admins can view images"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'images' 
    AND is_admin()
  );

-- Allow admins to update files in images bucket
CREATE POLICY "Admins can update images"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'images' 
    AND is_admin()
  )
  WITH CHECK (
    bucket_id = 'images' 
    AND is_admin()
  );