import { Car } from '@/api/db';

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CheckCheck, ChevronLeft, ChevronRight, Copy, ExternalLink, Link2, User, Wrench } from 'lucide-react';

import QRCodeDisplay from '@/components/QRCodeDisplay';
import { generateUniqueId } from '@/lib/utils';

const steps = [
  { id: 1, title: 'العميل', icon: User },
  { id: 2, title: 'البطاقة', icon: Wrench },
  { id: 3, title: 'الرابط', icon: Link2 },
];

export default function AddCar() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [savedCar, setSavedCar] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    plate_number: '',
    car_type: '',
    notes: '',
  });

  const carUrl = useMemo(
    () => savedCar ? `${window.location.origin}/car/${savedCar.unique_id}` : '',
    [savedCar]
  );

  const update = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const isStepValid =
    currentStep === 1
      ? formData.customer_name.trim() && formData.customer_phone.trim()
      : currentStep === 2
        ? formData.plate_number.trim()
        : true;

  const handleSave = async () => {
    setLoading(true);
    setError('');

    try {
      const today = new Date().toISOString().split('T')[0];
      const created = await Car.create({
        unique_id: generateUniqueId(),
        customer_name: formData.customer_name.trim(),
        customer_phone: formData.customer_phone.trim(),
        plate_number: formData.plate_number.trim(),
        car_type: formData.car_type.trim() || 'غير محدد',
        notes: formData.notes.trim() || null,
        status: 'داخل الورشة',
        last_visit: today,
      });
      setSavedCar(created);
    } catch (err) {
      setError(err?.message || 'تعذر حفظ البطاقة. تأكد من إعدادات Supabase ثم حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(carUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (savedCar) {
    return (
      <div className="px-4 pt-6 pb-6 space-y-5" dir="rtl">
        <div className="rounded-2xl bg-card border border-border/80 p-5 shadow-sm text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center mx-auto mb-4">
            <Check className="w-7 h-7 text-emerald-600 dark:text-emerald-300" />
          </div>
          <h1 className="text-2xl font-black text-foreground">تم توليد البطاقة</h1>
          <p className="text-sm text-muted-foreground mt-1">الرابط جاهز للمشاركة مع العميل.</p>
        </div>

        <div className="rounded-2xl bg-card border border-border/80 p-5 shadow-sm space-y-4">
          <div className="text-center">
            <p className="text-xs font-bold text-muted-foreground mb-1">معرف البطاقة</p>
            <span className="font-mono font-black text-2xl text-primary tracking-wide">{savedCar.unique_id}</span>
          </div>
          <div className="flex justify-center">
            <QRCodeDisplay value={carUrl} size={180} />
          </div>
          <div className="rounded-xl bg-muted/70 p-3">
            <p className="text-xs font-bold text-muted-foreground mb-1">رابط البطاقة</p>
            <p className="text-xs text-foreground break-all font-mono ltr">{carUrl}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 h-12 rounded-xl bg-card border border-border/80 text-foreground font-bold text-sm"
          >
            {copied ? <CheckCheck className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            {copied ? 'تم النسخ' : 'نسخ الرابط'}
          </button>
          <button
            onClick={() => navigate(`/cars/${savedCar.id}`)}
            className="flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-primary-foreground font-bold text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            فتح البطاقة
          </button>
        </div>

        <button
          onClick={() => {
            setSavedCar(null);
            setCurrentStep(1);
            setFormData({ customer_name: '', customer_phone: '', plate_number: '', car_type: '', notes: '' });
          }}
          className="w-full h-12 rounded-xl border border-border/80 text-foreground font-bold text-sm"
        >
          إنشاء بطاقة جديدة
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 pt-5 pb-6" dir="rtl">
      <div className="rounded-2xl bg-card border border-border/80 p-4 shadow-sm mb-5">
        <p className="text-xs font-bold text-muted-foreground">إنشاء بطاقة عميل</p>
        <h1 className="text-2xl font-black text-foreground mt-1">سحب المعلومات خطوة بخطوة</h1>
        <p className="text-sm text-muted-foreground mt-1">أدخل الضروري فقط، والنظام يولد رابط البطاقة تلقائياً.</p>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center gap-1 min-w-0">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                  currentStep > step.id ? 'bg-emerald-500 text-white' :
                  currentStep === step.id ? 'bg-primary text-primary-foreground' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {currentStep > step.id ? <Check className="w-4 h-4" /> : <step.icon className="w-4 h-4" />}
                </div>
                <span className="text-[11px] font-bold text-muted-foreground">{step.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 mb-5 ${currentStep > step.id ? 'bg-emerald-500' : 'bg-border'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border/80 p-4 shadow-sm space-y-4">
        {currentStep === 1 && (
          <>
            <Field label="اسم العميل" value={formData.customer_name} onChange={v => update('customer_name', v)} placeholder="مثال: محمد عبدالله" required />
            <Field label="رقم الجوال" value={formData.customer_phone} onChange={v => update('customer_phone', v)} placeholder="05xxxxxxxx" type="tel" required />
          </>
        )}

        {currentStep === 2 && (
          <>
            <Field label="رقم اللوحة" value={formData.plate_number} onChange={v => update('plate_number', v)} placeholder="مثال: أ ب ج 1234" required />
            <Field label="نوع السيارة، اختياري" value={formData.car_type} onChange={v => update('car_type', v)} placeholder="مثال: تويوتا" />
            <div>
              <label className="block text-sm font-bold text-foreground mb-2">ملاحظات، اختياري</label>
              <textarea
                value={formData.notes}
                onChange={e => update('notes', e.target.value)}
                placeholder="أي ملاحظة مهمة للبطاقة..."
                rows={3}
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>
          </>
        )}

        {currentStep === 3 && (
          <div className="space-y-3">
            <ReviewRow label="العميل" value={formData.customer_name} />
            <ReviewRow label="الجوال" value={formData.customer_phone} />
            <ReviewRow label="اللوحة" value={formData.plate_number} />
            <ReviewRow label="نوع السيارة" value={formData.car_type || 'غير محدد'} />
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-6">
        {currentStep > 1 && (
          <button
            onClick={prevStep}
            className="flex items-center gap-2 h-12 px-5 rounded-xl border border-border/80 text-foreground font-bold"
          >
            <ChevronRight className="w-4 h-4" />
            رجوع
          </button>
        )}
        {currentStep < steps.length ? (
          <button
            onClick={nextStep}
            disabled={!isStepValid}
            className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-primary-foreground font-black disabled:opacity-50"
          >
            التالي
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-primary-foreground font-black disabled:opacity-50"
          >
            {loading ? 'جاري الحفظ...' : 'حفظ وتوليد الرابط'}
          </button>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-destructive text-center">{error}</p>}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text', required }) {
  return (
    <div>
      <label className="block text-sm font-bold text-foreground mb-2">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-border/70 last:border-0">
      <span className="text-sm text-muted-foreground font-bold">{label}</span>
      <span className="text-sm text-foreground font-black text-left">{value}</span>
    </div>
  );
}
