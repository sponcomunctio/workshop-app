import { Car, MaintenanceRecord } from '@/api/db';

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

import { Phone, MessageCircle, Edit, Plus, ChevronRight, Gauge, Calendar, User, Hash, CarIcon, Copy, CheckCheck, Trash2, AlertTriangle } from 'lucide-react';
import { formatDate, formatKm, getMaintenanceStatus, buildWhatsAppUrl } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';
import QRCodeDisplay from '@/components/QRCodeDisplay';
import WhatsAppReminderButton from '@/components/WhatsAppReminderButton';

const STATUS_OPTIONS = ['داخل الورشة', 'قيد الفحص', 'بانتظار قطع', 'جاري الإصلاح', 'جاهزة للتسليم', 'تم التسليم'];

export default function CarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    const [carData, recordsData] = await Promise.all([
      Car.get(id),
      MaintenanceRecord.filter({ car_id: id }, '-date', 50),
    ]);
    setCar(carData);
    setRecords(recordsData);
    setLoading(false);
  };

  const updateStatus = async (newStatus) => {
    setUpdatingStatus(true);
    setError('');
    try {
      await Car.update(id, { status: newStatus });
      setCar(prev => ({ ...prev, status: newStatus }));
    } catch (err) {
      setError(err?.message || 'تعذر تحديث الحالة.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCopy = async () => {
    const url = `${window.location.origin}/car/${car.unique_id}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="px-4 pt-5">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/2" />
          <div className="h-32 bg-muted rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="px-4 pt-5 text-center">
        <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-3" />
        <h2 className="text-lg font-bold">السيارة غير موجودة</h2>
        <Link to="/cars" className="text-primary text-sm mt-2 inline-block">← العودة للسيارات</Link>
      </div>
    );
  }

  const carUrl = `${window.location.origin}/car/${car.unique_id}`;
  const maintenanceStatus = getMaintenanceStatus(car.next_maintenance_date);

  return (
    <div className="pb-6" dir="rtl">
      {/* Hero */}
      <div className="bg-primary px-4 pt-5 pb-8">
        <button onClick={() => navigate('/cars')} className="flex items-center gap-1 text-primary-foreground/70 text-sm mb-4">
          <ChevronRight className="w-4 h-4" />
          السيارات
        </button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-black text-primary-foreground">{car.customer_name}</h1>
            <p className="text-primary-foreground/80 text-sm mt-0.5">{car.car_type} {car.model && `• ${car.model}`}</p>
            <div className="mt-2">
              <StatusBadge status={car.status} size="sm" />
            </div>
          </div>
          <span className="font-mono font-black text-lg bg-white/20 text-white px-3 py-1.5 rounded-xl">
            {car.plate_number}
          </span>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-4">
        {/* Quick Actions */}
        <div className="bg-card rounded-2xl border border-border p-3 grid grid-cols-4 gap-2">
          <a href={`tel:${car.customer_phone}`} className="flex flex-col items-center gap-1 p-2 rounded-xl bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300">
            <Phone className="w-5 h-5" />
            <span className="text-[10px] font-medium">اتصال</span>
          </a>
          <button
            onClick={() => {
              const { default: WA } = { default: null };
              window.open(buildWhatsAppUrl(car.customer_phone, `مرحباً ${car.customer_name}، نود إعلامكم بتحديث خاص بسيارتكم`), '_blank');
            }}
            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-[10px] font-medium">واتساب</span>
          </button>
          <Link
            to={`/cars/${id}/edit`}
            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
          >
            <Edit className="w-5 h-5" />
            <span className="text-[10px] font-medium">تعديل</span>
          </Link>
          <button
            onClick={handleCopy}
            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300"
          >
            {copied ? <CheckCheck className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            <span className="text-[10px] font-medium">{copied ? 'تم' : 'نسخ'}</span>
          </button>
        </div>

        {/* Status Update */}
        <div className="bg-card rounded-2xl border border-border p-4">
          <h3 className="text-sm font-bold text-foreground mb-3">تغيير الحالة</h3>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map(status => (
              <button
                key={status}
                onClick={() => updateStatus(status)}
                disabled={updatingStatus}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                  car.status === status
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border text-foreground hover:border-primary/50'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        </div>

        {/* Car Info */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-sm font-bold text-foreground">معلومات السيارة</h3>
          </div>
          <InfoRow icon={<User className="w-4 h-4" />} label="العميل" value={car.customer_name} />
          <InfoRow icon={<Phone className="w-4 h-4" />} label="الجوال" value={car.customer_phone} />
          <InfoRow icon={<CarIcon className="w-4 h-4" />} label="نوع السيارة" value={`${car.car_type}${car.model ? ` ${car.model}` : ''}`} />
          <InfoRow icon={<Hash className="w-4 h-4" />} label="رقم اللوحة" value={car.plate_number} mono />
          {car.color && <InfoRow icon={<CarIcon className="w-4 h-4" />} label="اللون" value={car.color} />}
          {car.current_km && <InfoRow icon={<Gauge className="w-4 h-4" />} label="الكيلومترات" value={formatKm(car.current_km)} />}
          {car.last_maintenance_date && <InfoRow icon={<Calendar className="w-4 h-4" />} label="آخر صيانة" value={formatDate(car.last_maintenance_date)} />}
          {car.next_maintenance_date && (
            <InfoRow
              icon={<Calendar className="w-4 h-4" />}
              label="الصيانة القادمة"
              value={formatDate(car.next_maintenance_date)}
              extra={maintenanceStatus && <span className={`text-xs font-medium ${maintenanceStatus.color}`}>{maintenanceStatus.label}</span>}
            />
          )}
          {car.next_maintenance_km && (
            <InfoRow
              icon={<Gauge className="w-4 h-4" />}
              label="كم الصيانة القادمة"
              value={formatKm(car.next_maintenance_km)}
              extra={car.current_km && (
                <span className={`text-xs font-semibold ${car.next_maintenance_km - car.current_km <= 0 ? 'text-red-500' : 'text-orange-500'}`}>
                  {car.next_maintenance_km - car.current_km <= 0
                    ? `تجاوز ${formatKm(Math.abs(car.next_maintenance_km - car.current_km))}`
                    : `متبقي ${formatKm(car.next_maintenance_km - car.current_km)}`}
                </span>
              )}
            />
          )}
          {car.notes && <InfoRow icon={<CarIcon className="w-4 h-4" />} label="ملاحظات" value={car.notes} />}
        </div>

        {/* WhatsApp Smart Reminder */}
        {(car.next_maintenance_date || car.next_maintenance_km) && (
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-2xl p-4">
            <p className="text-sm font-bold text-green-800 dark:text-green-300 mb-1">📲 تذكير الصيانة</p>
            <p className="text-xs text-green-700 dark:text-green-400 mb-3">
              أرسل تذكيراً تلقائياً للعميل يتضمن موعد الصيانة والكيلومترات المتبقية
            </p>
            <WhatsAppReminderButton car={car} label="إرسال تذكير واتساب" />
          </div>
        )}

        {/* QR Code */}
        <button
          onClick={() => setShowQR(!showQR)}
          className="w-full bg-card border border-border rounded-2xl p-4 text-right"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-foreground">رمز QR ورابط السيارة</span>
            <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${showQR ? 'rotate-90' : ''}`} />
          </div>
        </button>
        {showQR && (
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center gap-3">
            <QRCodeDisplay value={carUrl} size={180} />
            <p className="text-xs text-muted-foreground text-center break-all">{carUrl}</p>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-xl text-sm font-medium"
            >
              {copied ? <CheckCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'تم النسخ' : 'نسخ الرابط'}
            </button>
          </div>
        )}

        {/* Maintenance Records */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-foreground">سجل الصيانة ({records.length})</h3>
            <button
              onClick={() => setShowAddRecord(true)}
              className="flex items-center gap-1.5 bg-primary text-primary-foreground px-3 h-9 rounded-xl text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              إضافة
            </button>
          </div>

          {records.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-8 text-center">
              <p className="text-muted-foreground text-sm">لا توجد سجلات صيانة بعد</p>
            </div>
          ) : (
            <div className="space-y-3">
              {records.map(record => (
                <MaintenanceRecordCard key={record.id} record={record} />
              ))}
            </div>
          )}
        </div>
      </div>

      {showAddRecord && (
        <AddMaintenanceModal
          carId={id}
          carUniqueId={car.unique_id}
          onClose={() => setShowAddRecord(false)}
          onSaved={() => { setShowAddRecord(false); loadData(); }}
        />
      )}
    </div>
  );
}

function InfoRow({ icon, label, value, mono, extra }) {
  return (
    <div className="flex items-center px-4 py-3 border-b border-border last:border-b-0 gap-3">
      <div className="text-muted-foreground flex-shrink-0">{icon}</div>
      <span className="text-sm text-muted-foreground w-28 flex-shrink-0">{label}</span>
      <div className="flex items-center gap-2 flex-1">
        <span className={`text-sm font-semibold text-foreground ${mono ? 'font-mono' : ''}`}>{value}</span>
        {extra}
      </div>
    </div>
  );
}

function MaintenanceRecordCard({ record }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <div className="flex items-start justify-between mb-2">
        <span className="text-sm font-bold text-foreground">{formatDate(record.date)}</span>
        {record.cost && (
          <span className="text-sm font-bold text-primary">{Number(record.cost).toLocaleString('ar-SA')} ر.س</span>
        )}
      </div>
      <p className="text-sm text-foreground mb-2">{record.work_done}</p>
      {record.km_at_service && (
        <p className="text-xs text-muted-foreground">{formatKm(record.km_at_service)}</p>
      )}
      {record.parts_used && (
        <p className="text-xs text-muted-foreground mt-1">القطع: {record.parts_used}</p>
      )}
      {record.technician_name && (
        <p className="text-xs text-muted-foreground mt-1">الفني: {record.technician_name}</p>
      )}
      {record.notes && (
        <p className="text-xs text-muted-foreground mt-1 bg-muted rounded-lg p-2">{record.notes}</p>
      )}
    </div>
  );
}

function AddMaintenanceModal({ carId, carUniqueId, onClose, onSaved }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    km_at_service: '',
    work_done: '',
    parts_used: '',
    cost: '',
    technician_name: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await MaintenanceRecord.create({
        ...form,
        car_id: carId,
        car_unique_id: carUniqueId,
        km_at_service: form.km_at_service ? Number(form.km_at_service) : null,
        cost: form.cost ? Number(form.cost) : null,
      });
      onSaved();
    } catch (err) {
      setError(err?.message || 'تعذر حفظ سجل الصيانة.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end" dir="rtl">
      <div className="bg-card w-full rounded-t-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-card border-b border-border px-4 py-4 flex items-center justify-between">
          <h3 className="font-black text-lg text-foreground">إضافة سجل صيانة</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-lg">×</button>
        </div>
        <div className="px-4 py-4 space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">التاريخ *</label>
            <input type="date" value={form.date} onChange={e => update('date', e.target.value)} className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">الأعمال المنفذة *</label>
            <textarea value={form.work_done} onChange={e => update('work_done', e.target.value)} rows={3} placeholder="اذكر الأعمال التي تمت..." className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold mb-2">الكيلومترات</label>
              <input type="number" value={form.km_at_service} onChange={e => update('km_at_service', e.target.value)} className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="45000" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">التكلفة (ر.س)</label>
              <input type="number" value={form.cost} onChange={e => update('cost', e.target.value)} className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">القطع المستخدمة</label>
            <input type="text" value={form.parts_used} onChange={e => update('parts_used', e.target.value)} className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="مثال: فلتر زيت، شمعات إشعال..." />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">اسم الفني</label>
            <input type="text" value={form.technician_name} onChange={e => update('technician_name', e.target.value)} className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="اسم الفني المسؤول" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">ملاحظات</label>
            <textarea value={form.notes} onChange={e => update('notes', e.target.value)} rows={2} className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
          </div>
          <button
            onClick={handleSave}
            disabled={saving || !form.work_done}
            title={error || undefined}
            className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-bold text-lg disabled:opacity-50"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ السجل'}
          </button>
        </div>
      </div>
    </div>
  );
}
