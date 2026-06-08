-- ================================================
-- مخطط قاعدة بيانات نظام ورشة مجموعة النور غير
-- شغّل هذا في Supabase → SQL Editor
-- ================================================

-- جدول العملاء
CREATE TABLE IF NOT EXISTS customers (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  phone         text NOT NULL,
  notes         text,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

-- جدول السيارات
CREATE TABLE IF NOT EXISTS cars (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unique_id             text UNIQUE NOT NULL,
  customer_id           text,
  customer_name         text NOT NULL,
  customer_phone        text NOT NULL,
  car_type              text NOT NULL,
  model                 text,
  plate_number          text NOT NULL,
  color                 text,
  current_km            numeric,
  next_maintenance_km   numeric,
  last_maintenance_date date,
  next_maintenance_date date,
  last_visit            date,
  status                text DEFAULT 'داخل الورشة' CHECK (status IN (
    'داخل الورشة','قيد الفحص','بانتظار قطع','جاري الإصلاح','جاهزة للتسليم','تم التسليم'
  )),
  notes                 text,
  created_at            timestamptz DEFAULT now(),
  updated_at            timestamptz DEFAULT now()
);

-- جدول سجلات الصيانة
CREATE TABLE IF NOT EXISTS maintenance_records (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id          text NOT NULL,
  car_unique_id   text,
  date            date NOT NULL,
  km_at_service   numeric,
  work_done       text NOT NULL,
  parts_used      text,
  cost            numeric,
  technician_name text,
  notes           text,
  images          text[] DEFAULT '{}',
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

-- جدول إعدادات الورشة (صف واحد فقط id=1)
CREATE TABLE IF NOT EXISTS workshop_settings (
  id                 integer PRIMARY KEY DEFAULT 1,
  workshop_name      text DEFAULT 'مجموعة النور غير لخدمات السيارات',
  phone              text,
  whatsapp           text,
  address            text,
  protected_password text DEFAULT '1234',
  logo_url           text,
  updated_at         timestamptz DEFAULT now()
);

-- أدخل صف إعدادات افتراضي
INSERT INTO workshop_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

-- ================================================
-- Row Level Security (RLS)
-- ================================================
-- تفعيل RLS على كل الجداول
ALTER TABLE customers          ENABLE ROW LEVEL SECURITY;
ALTER TABLE cars               ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE workshop_settings  ENABLE ROW LEVEL SECURITY;

-- سياسات مفتوحة (للمستخدمين المصادق عليهم)
-- يمكنك لاحقاً تقييدها بـ auth.uid()

CREATE POLICY "allow_all_authenticated" ON customers
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "allow_all_authenticated" ON cars
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "allow_all_authenticated" ON maintenance_records
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "allow_all_authenticated" ON workshop_settings
  FOR ALL USING (auth.role() = 'authenticated');

-- السماح للعموم بقراءة السيارات عبر unique_id (للصفحة العامة)
CREATE POLICY "allow_public_read_by_unique_id" ON cars
  FOR SELECT USING (true);

CREATE POLICY "allow_public_read" ON maintenance_records
  FOR SELECT USING (true);

CREATE POLICY "allow_public_read_settings" ON workshop_settings
  FOR SELECT USING (true);

-- ================================================
-- Storage bucket للصور
-- ================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('maintenance-images', 'maintenance-images', true)
ON CONFLICT DO NOTHING;

CREATE POLICY "allow_public_read_images" ON storage.objects
  FOR SELECT USING (bucket_id = 'maintenance-images');

CREATE POLICY "allow_auth_upload_images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'maintenance-images' AND auth.role() = 'authenticated');
