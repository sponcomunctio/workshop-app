# نظام ورشة مجموعة النور غير 🔧

نظام إدارة ورشة سيارات مبني بـ React + Vite + Supabase.

## المتطلبات
- Node.js 18+
- حساب Supabase

## التثبيت المحلي

```bash
npm install
cp .env.example .env.local
# عدّل .env.local وأضف بيانات Supabase
npm run dev
```

## إعداد Supabase

1. أنشئ مشروع جديد على [supabase.com](https://supabase.com)
2. روح لـ **SQL Editor** وشغّل محتوى `supabase-schema.sql`
3. من **Project Settings → API** انسخ:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public key` → `VITE_SUPABASE_ANON_KEY`
4. من **Authentication → Users** أضف مستخدم admin

## النشر على Vercel

1. ارفع الكود على GitHub
2. اربط الـ repo مع Vercel
3. أضف Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. انشر!

## الصفحات

| الصفحة | الرابط |
|--------|--------|
| الداشبورد | `/` |
| السيارات | `/cars` |
| إضافة سيارة | `/add-car` |
| تفاصيل سيارة | `/cars/:id` |
| البحث | `/search` |
| الصيانة | `/maintenance` |
| الإعدادات | `/settings` |
| بطاقة عامة | `/car/:uniqueId` |
