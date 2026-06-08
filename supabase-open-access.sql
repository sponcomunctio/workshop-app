-- افتح النظام بدون تسجيل دخول.
-- شغل هذا الملف مرة واحدة في Supabase SQL Editor بعد نشر التعديلات.

ALTER TABLE cars DROP CONSTRAINT IF EXISTS cars_status_check;
ALTER TABLE cars
  ADD CONSTRAINT cars_status_check CHECK (status IN (
    'داخل الورشة',
    'قيد الفحص',
    'بانتظار قطع',
    'جاري الإصلاح',
    'جاهزة للتسليم',
    'تم التسليم'
  ));

ALTER TABLE cars ALTER COLUMN status SET DEFAULT 'داخل الورشة';

DROP POLICY IF EXISTS "allow_all_authenticated" ON customers;
DROP POLICY IF EXISTS "allow_all_authenticated" ON cars;
DROP POLICY IF EXISTS "allow_all_authenticated" ON maintenance_records;
DROP POLICY IF EXISTS "allow_all_authenticated" ON workshop_settings;
DROP POLICY IF EXISTS "allow_public_read_by_unique_id" ON cars;
DROP POLICY IF EXISTS "allow_public_read" ON maintenance_records;
DROP POLICY IF EXISTS "allow_public_read_settings" ON workshop_settings;
DROP POLICY IF EXISTS "open_customers_access" ON customers;
DROP POLICY IF EXISTS "open_cars_access" ON cars;
DROP POLICY IF EXISTS "open_maintenance_records_access" ON maintenance_records;
DROP POLICY IF EXISTS "open_workshop_settings_access" ON workshop_settings;

CREATE POLICY "open_customers_access" ON customers
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "open_cars_access" ON cars
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "open_maintenance_records_access" ON maintenance_records
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "open_workshop_settings_access" ON workshop_settings
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_public_read_images" ON storage.objects;
DROP POLICY IF EXISTS "allow_auth_upload_images" ON storage.objects;

CREATE POLICY "open_read_images" ON storage.objects
  FOR SELECT USING (bucket_id = 'maintenance-images');

CREATE POLICY "open_upload_images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'maintenance-images');
