// db.js — بديل base44 يستخدم Supabase مباشرة
import { supabase } from '@/lib/supabase';

// ---- AUTH ----
export const auth = {
  // تسجيل الدخول بالإيميل وكلمة المرور
  signIn: (email, password) =>
    supabase.auth.signInWithPassword({ email, password }),

  // تسجيل مستخدم جديد
  signUp: (email, password) =>
    supabase.auth.signUp({ email, password }),

  // تسجيل الخروج
  signOut: () => supabase.auth.signOut(),

  // جلب المستخدم الحالي
  getUser: async () => {
    const { data } = await supabase.auth.getUser();
    return data?.user ?? null;
  },

  // الاستماع لتغيرات الجلسة
  onAuthStateChange: (callback) =>
    supabase.auth.onAuthStateChange(callback),
};

// ---- HELPERS ----
const handle = async (promise) => {
  const { data, error } = await promise;
  if (error) throw error;
  return data;
};

const tableFields = {
  cars: new Set([
    'unique_id',
    'customer_id',
    'customer_name',
    'customer_phone',
    'car_type',
    'model',
    'plate_number',
    'color',
    'current_km',
    'next_maintenance_km',
    'last_maintenance_date',
    'next_maintenance_date',
    'last_visit',
    'status',
    'notes',
  ]),
  customers: new Set(['name', 'phone', 'notes']),
  maintenance_records: new Set([
    'car_id',
    'car_unique_id',
    'date',
    'km_at_service',
    'work_done',
    'parts_used',
    'cost',
    'technician_name',
    'notes',
    'images',
  ]),
  workshop_settings: new Set([
    'id',
    'workshop_name',
    'phone',
    'whatsapp',
    'address',
    'protected_password',
    'logo_url',
  ]),
};

const numericFields = new Set(['current_km', 'next_maintenance_km', 'km_at_service', 'cost']);
const dateFields = new Set(['last_maintenance_date', 'next_maintenance_date', 'last_visit', 'date']);

const sanitize = (table, data) => {
  const allowed = tableFields[table];
  return Object.entries(data).reduce((record, [key, value]) => {
    if (!allowed.has(key) || value === undefined) return record;

    if ((numericFields.has(key) || dateFields.has(key)) && value === '') {
      record[key] = null;
      return record;
    }

    if (numericFields.has(key) && value !== null) {
      record[key] = Number(value);
      return record;
    }

    record[key] = value;
    return record;
  }, {});
};

// ---- ENTITIES ----

// CAR
export const Car = {
  list: (order = '-created_at', limit = 200) => {
    const col = order.startsWith('-') ? order.slice(1) : order;
    const asc = !order.startsWith('-');
    return handle(
      supabase.from('cars').select('*').order(col, { ascending: asc }).limit(limit)
    );
  },
  get: (id) =>
    handle(supabase.from('cars').select('*').eq('id', id).single()),

  getByUniqueId: (uniqueId) =>
    handle(supabase.from('cars').select('*').eq('unique_id', uniqueId).single()),

  filter: (filters, order = '-created_at', limit = 200) => {
    const col = order.startsWith('-') ? order.slice(1) : order;
    const asc = !order.startsWith('-');
    let q = supabase.from('cars').select('*');
    Object.entries(filters).forEach(([k, v]) => { q = q.eq(k, v); });
    return handle(q.order(col, { ascending: asc }).limit(limit));
  },

  create: (data) =>
    handle(supabase.from('cars').insert([sanitize('cars', data)]).select().single()),

  update: (id, data) =>
    handle(supabase.from('cars').update(sanitize('cars', data)).eq('id', id).select().single()),

  delete: (id) =>
    handle(supabase.from('cars').delete().eq('id', id)),
};

// CUSTOMER
export const Customer = {
  list: (order = '-created_at', limit = 200) => {
    const col = order.startsWith('-') ? order.slice(1) : order;
    const asc = !order.startsWith('-');
    return handle(
      supabase.from('customers').select('*').order(col, { ascending: asc }).limit(limit)
    );
  },
  get: (id) =>
    handle(supabase.from('customers').select('*').eq('id', id).single()),

  filter: (filters, order = '-created_at', limit = 200) => {
    const col = order.startsWith('-') ? order.slice(1) : order;
    const asc = !order.startsWith('-');
    let q = supabase.from('customers').select('*');
    Object.entries(filters).forEach(([k, v]) => { q = q.eq(k, v); });
    return handle(q.order(col, { ascending: asc }).limit(limit));
  },

  create: (data) =>
    handle(supabase.from('customers').insert([sanitize('customers', data)]).select().single()),

  update: (id, data) =>
    handle(supabase.from('customers').update(sanitize('customers', data)).eq('id', id).select().single()),

  delete: (id) =>
    handle(supabase.from('customers').delete().eq('id', id)),
};

// MAINTENANCE RECORD
export const MaintenanceRecord = {
  list: (order = '-created_at', limit = 200) => {
    const col = order.startsWith('-') ? order.slice(1) : order;
    const asc = !order.startsWith('-');
    return handle(
      supabase.from('maintenance_records').select('*').order(col, { ascending: asc }).limit(limit)
    );
  },
  get: (id) =>
    handle(supabase.from('maintenance_records').select('*').eq('id', id).single()),

  filter: (filters, order = '-created_at', limit = 200) => {
    const col = order.startsWith('-') ? order.slice(1) : order;
    const asc = !order.startsWith('-');
    let q = supabase.from('maintenance_records').select('*');
    Object.entries(filters).forEach(([k, v]) => { q = q.eq(k, v); });
    return handle(q.order(col, { ascending: asc }).limit(limit));
  },

  create: (data) =>
    handle(supabase.from('maintenance_records').insert([sanitize('maintenance_records', data)]).select().single()),

  update: (id, data) =>
    handle(supabase.from('maintenance_records').update(sanitize('maintenance_records', data)).eq('id', id).select().single()),

  delete: (id) =>
    handle(supabase.from('maintenance_records').delete().eq('id', id)),
};

// WORKSHOP SETTINGS
export const WorkshopSettings = {
  get: async () => {
    const { data } = await supabase.from('workshop_settings').select('*').limit(1).single();
    return data;
  },

  upsert: (data) =>
    handle(
      supabase.from('workshop_settings').upsert([sanitize('workshop_settings', { id: 1, ...data })]).select().single()
    ),
};

// FILE UPLOAD (يستخدم Supabase Storage)
export const uploadFile = async (file, bucket = 'maintenance-images') => {
  const ext = file.name.split('.').pop();
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { data, error } = await supabase.storage.from(bucket).upload(filename, file);
  if (error) throw error;
  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
  return { file_url: urlData.publicUrl };
};
