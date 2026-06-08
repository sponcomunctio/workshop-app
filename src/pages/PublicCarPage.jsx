import { Car, MaintenanceRecord, WorkshopSettings } from '@/api/db';

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, CarIcon, Gauge, MapPin, MessageCircle, Phone, Star, Wrench } from 'lucide-react';

import { buildWhatsAppUrl, formatDate, formatKm } from '@/lib/utils';

export default function PublicCarPage() {
  const { uniqueId } = useParams();
  const [car, setCar] = useState(null);
  const [records, setRecords] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    loadData();
  }, [uniqueId]);

  const loadData = async () => {
    try {
      const [found, workshopSettings] = await Promise.all([
        Car.getByUniqueId(uniqueId),
        WorkshopSettings.get(),
      ]);

      if (!found) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const recs = await MaintenanceRecord.filter({ car_id: found.id }, '-date', 50);
      setCar(found);
      setRecords(recs);
      setSettings(workshopSettings || null);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const workshopName = settings?.workshop_name || 'مجموعة النور غير لخدمات السيارات';
  const workshopPhone = settings?.phone || '';
  const workshopWhatsApp = settings?.whatsapp || workshopPhone || car?.customer_phone || '';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50" dir="rtl">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound || !car) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4" dir="rtl">
        <div className="text-center">
          <CarIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h1 className="text-xl font-black text-slate-800">البطاقة غير موجودة</h1>
          <p className="text-slate-500 mt-2">تأكد من الرابط أو اطلب رابطاً جديداً من الورشة.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">
      <header className="bg-primary px-4 pt-12 pb-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center mx-auto mb-4">
          <Wrench className="w-8 h-8 text-white" />
        </div>
        <p className="text-white/70 text-sm font-bold">بطاقة خدمة السيارة</p>
        <h1 className="text-2xl font-black text-white mt-1">{workshopName}</h1>
        <div className="inline-flex items-center gap-2 mt-4 bg-white/15 rounded-2xl px-5 py-2.5 border border-white/20">
          <CarIcon className="w-4 h-4 text-white" />
          <span className="font-mono font-black text-white text-lg tracking-widest">{car.plate_number}</span>
        </div>
      </header>

      <main className="max-w-sm mx-auto px-4 -mt-8 pb-10 space-y-4">
        <section className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <p className="text-xs text-slate-400 font-bold">صاحب المركبة</p>
            <h2 className="text-xl font-black text-slate-800 mt-1">{car.customer_name}</h2>
            <p className="text-sm text-slate-500 mt-1">{car.car_type || 'غير محدد'}</p>
          </div>

          <div className="p-4 grid grid-cols-2 gap-3">
            <a
              href={buildWhatsAppUrl(car.customer_phone, `مرحباً ${car.customer_name}، نتواصل معك بخصوص سيارتك`)}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center gap-2 h-20 rounded-2xl bg-emerald-500 text-white font-black text-sm"
            >
              <MessageCircle className="w-6 h-6" />
              واتساب العميل
            </a>
            {workshopWhatsApp && (
              <a
                href={buildWhatsAppUrl(workshopWhatsApp, `مرحباً، لدي استفسار بخصوص بطاقة السيارة ${car.plate_number}`)}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center gap-2 h-20 rounded-2xl bg-primary text-white font-black text-sm"
              >
                <Phone className="w-6 h-6" />
                تواصل مع الورشة
              </a>
            )}
          </div>
        </section>

        <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-black text-slate-800">معلومات البطاقة</h3>
          </div>
          <div className="p-5 space-y-3">
            {car.current_km && <InfoRow icon={<Gauge className="w-4 h-4" />} label="الممشى الحالي" value={formatKm(car.current_km)} />}
            {car.next_maintenance_date && <InfoRow icon={<Calendar className="w-4 h-4" />} label="الصيانة القادمة" value={formatDate(car.next_maintenance_date)} />}
            {car.next_maintenance_km && <InfoRow icon={<Gauge className="w-4 h-4" />} label="كم الصيانة القادمة" value={formatKm(car.next_maintenance_km)} />}
            {car.notes && (
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-3">
                <p className="text-xs font-black text-amber-700 mb-1">ملاحظات</p>
                <p className="text-sm text-amber-800">{car.notes}</p>
              </div>
            )}
            {!car.current_km && !car.next_maintenance_date && !car.next_maintenance_km && !car.notes && (
              <p className="text-sm text-slate-500">لا توجد بيانات إضافية لهذه البطاقة.</p>
            )}
          </div>
        </section>

        {records.length > 0 && (
          <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-black text-slate-800">سجل الصيانة</h3>
            </div>
            <div className="p-5 space-y-3">
              {records.map(record => (
                <div key={record.id} className="bg-slate-50 rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm font-black text-slate-700">{formatDate(record.date)}</span>
                    {record.cost && <span className="text-sm font-black text-primary">{Number(record.cost).toLocaleString('ar-SA')} ر.س</span>}
                  </div>
                  <p className="text-sm text-slate-600 mt-2">{record.work_done}</p>
                  {record.parts_used && <p className="text-xs text-slate-400 mt-1">القطع: {record.parts_used}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="grid grid-cols-2 gap-3">
          {settings?.address && (
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(settings.address)}`}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center gap-1.5 h-16 rounded-2xl bg-white text-primary font-black text-xs border border-slate-100 shadow-sm"
            >
              <MapPin className="w-5 h-5" />
              الوصول للورشة
            </a>
          )}
          <a
            href="https://search.google.com/local/writereview?placeid="
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1.5 h-16 rounded-2xl bg-white text-amber-600 font-black text-xs border border-slate-100 shadow-sm"
          >
            <Star className="w-5 h-5" />
            تقييم الورشة
          </a>
        </section>

        <p className="text-center text-xs text-slate-400 pt-2">{workshopName}</p>
      </main>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-2.5 px-3 rounded-2xl bg-slate-50">
      <div className="text-primary shrink-0">{icon}</div>
      <span className="text-xs text-slate-400 font-bold w-28 shrink-0">{label}</span>
      <span className="text-sm font-black text-slate-700">{value}</span>
    </div>
  );
}
