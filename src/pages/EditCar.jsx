import { Car } from '@/api/db';

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { ChevronRight, Check, Trash2 } from 'lucide-react';

const CAR_TYPES = ['تويوتا', 'هوندا', 'نيسان', 'هيونداي', 'كيا', 'مرسيدس', 'بي إم دبليو', 'أودي', 'فورد', 'شيفروليه', 'لكزس', 'إنفينيتي', 'جيب', 'رنج روفر', 'بورش', 'فولكس واغن', 'أخرى'];
const COLORS = ['أبيض', 'أسود', 'رمادي', 'فضي', 'أحمر', 'أزرق', 'أخضر', 'ذهبي', 'بيج', 'بني'];
const STATUS_OPTIONS = ['داخل الورشة', 'قيد الفحص', 'بانتظار قطع', 'جاري الإصلاح', 'جاهزة للتسليم', 'تم التسليم'];

export default function EditCar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    Car.get(id).then(car => {
      if (car) setForm(car);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = {
        customer_name: form.customer_name,
        customer_phone: form.customer_phone,
        car_type: form.car_type,
        model: form.model,
        plate_number: form.plate_number,
        color: form.color,
        status: form.status,
        current_km: form.current_km,
        next_maintenance_km: form.next_maintenance_km,
        last_maintenance_date: form.last_maintenance_date,
        next_maintenance_date: form.next_maintenance_date,
        notes: form.notes,
      };
      await Car.update(id, payload);
      navigate(`/cars/${id}`);
    } catch (err) {
      setError(err?.message || 'تعذر حفظ التعديلات.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('هل أنت متأكد من حذف هذه السيارة؟')) {
      await Car.delete(id);
      navigate('/cars');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-40"><div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" /></div>;
  }

  return (
    <div className="px-4 pt-5 pb-6" dir="rtl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="flex items-center text-muted-foreground text-sm gap-1">
          <ChevronRight className="w-4 h-4" />
        </button>
        <h1 className="text-xl font-black text-foreground">تعديل السيارة</h1>
      </div>

      <div className="space-y-5">
        <Section title="بيانات العميل">
          <Field label="اسم العميل *" value={form.customer_name} onChange={v => update('customer_name', v)} />
          <Field label="رقم الجوال *" value={form.customer_phone} onChange={v => update('customer_phone', v)} type="tel" />
        </Section>

        <Section title="بيانات السيارة">
          <SelectGrid label="نوع السيارة" value={form.car_type} onChange={v => update('car_type', v)} options={CAR_TYPES} />
          <Field label="الموديل / السنة" value={form.model} onChange={v => update('model', v)} />
          <Field label="رقم اللوحة" value={form.plate_number} onChange={v => update('plate_number', v)} />
          <SelectGrid label="اللون" value={form.color} onChange={v => update('color', v)} options={COLORS} />
        </Section>

        <Section title="بيانات الصيانة">
          <SelectGrid label="الحالة" value={form.status} onChange={v => update('status', v)} options={STATUS_OPTIONS} />
          <Field label="عدد الكيلومترات الحالي" value={form.current_km} onChange={v => update('current_km', v)} type="number" />
          <Field label="كيلومترات الصيانة القادمة" value={form.next_maintenance_km} onChange={v => update('next_maintenance_km', v)} type="number" placeholder="مثال: 50000" />
          <DateField label="تاريخ آخر صيانة" value={form.last_maintenance_date} onChange={v => update('last_maintenance_date', v)} />
          <DateField label="موعد الصيانة القادم" value={form.next_maintenance_date} onChange={v => update('next_maintenance_date', v)} />
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">ملاحظات</label>
            <textarea value={form.notes || ''} onChange={e => update('notes', e.target.value)} rows={3} className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
          </div>
        </Section>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 h-14 rounded-2xl bg-primary text-primary-foreground font-bold text-base disabled:opacity-50"
          >
            {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-5 h-5" />}
            {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
          </button>
          <button
            onClick={handleDelete}
            className="w-14 h-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
        {error && <p className="text-sm text-destructive text-center">{error}</p>}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
      </div>
      <div className="px-4 py-4 space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-foreground mb-2">{label}</label>
      <input
        type={type}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}

function DateField({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-foreground mb-2">{label}</label>
      <input
        type="date"
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}

function SelectGrid({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-foreground mb-2">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              value === opt
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background border-border text-foreground'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
