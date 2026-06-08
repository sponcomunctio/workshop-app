import { Car } from '@/api/db';

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import { CarIcon, Plus, Search, Calendar, Settings, Phone, ChevronLeft, MessageCircle, CheckCircle, Clock3, AlertTriangle } from 'lucide-react';
import { getMaintenanceStatus, buildWhatsAppUrl } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

const ACTIVE_STATUSES = ['داخل الورشة', 'قيد الفحص', 'بانتظار قطع', 'جاري الإصلاح', 'جاهزة للتسليم'];

export default function Dashboard() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [today] = useState(new Date().toLocaleDateString('ar-SA', { weekday: 'long', month: 'long', day: 'numeric' }));

  useEffect(() => { loadCars(); }, []);

  const loadCars = async () => {
    const data = await Car.list('-created_at', 200);
    setCars(data);
    setLoading(false);
  };

  const activeCars = cars.filter(c => ACTIVE_STATUSES.includes(c.status));
  const stats = {
    inWorkshop: activeCars.length,
    ready: cars.filter(c => c.status === 'جاهزة للتسليم').length,
    maintenance: cars.filter(c => {
      const s = getMaintenanceStatus(c.next_maintenance_date);
      return s && (s.type === 'overdue' || s.type === 'today' || s.type === 'soon');
    }).length,
    total: cars.length,
  };

  return (
    <div className="px-4 pt-5 pb-6 space-y-5" dir="rtl">
      <section className="rounded-2xl bg-card border border-border/80 p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground font-semibold">{today}</p>
            <h1 className="mt-1 text-2xl font-black text-foreground leading-tight">لوحة الورشة</h1>
            <p className="mt-1 text-sm text-muted-foreground">متابعة السيارات، الصيانة، والتسليم من مكان واحد.</p>
          </div>
          <Link
            to="/add-car"
            className="h-11 px-4 rounded-xl bg-primary text-primary-foreground inline-flex items-center gap-2 text-sm font-bold shadow-sm hover:bg-primary/90 transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            إضافة
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <StatCard icon={Clock3} value={loading ? '...' : stats.inWorkshop} label="داخل الورشة" tone="text-primary bg-accent" />
        <StatCard icon={CheckCircle} value={loading ? '...' : stats.ready} label="جاهزة للتسليم" tone="text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/30" />
        <StatCard icon={AlertTriangle} value={loading ? '...' : stats.maintenance} label="صيانة قريبة" tone="text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/30" />
        <StatCard icon={CarIcon} value={loading ? '...' : stats.total} label="إجمالي السيارات" tone="text-slate-700 bg-slate-100 dark:text-slate-300 dark:bg-slate-800/70" />
      </section>

      <section className="grid grid-cols-4 gap-2">
        {[
          { icon: CarIcon, label: 'السيارات', path: '/cars' },
          { icon: Search, label: 'البحث', path: '/search' },
          { icon: Calendar, label: 'الصيانة', path: '/maintenance' },
          { icon: Settings, label: 'الإعدادات', path: '/settings' },
        ].map(a => (
          <Link
            key={a.path}
            to={a.path}
            className="h-20 rounded-2xl bg-card border border-border/80 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors shadow-sm"
          >
            <a.icon className="w-5 h-5" />
            <span className="text-xs font-bold">{a.label}</span>
          </Link>
        ))}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-black text-foreground">السيارات النشطة</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{activeCars.length} سيارة تحتاج متابعة</p>
          </div>
          <Link to="/cars" className="text-primary text-sm font-bold flex items-center gap-1">
            عرض الكل <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-card rounded-2xl border border-border/80 p-4 animate-pulse">
                <div className="h-4 bg-muted rounded w-1/2 mb-2" />
                <div className="h-3 bg-muted rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : activeCars.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-2xl border border-border/80 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
              <CarIcon className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="font-bold text-foreground mb-1">لا توجد سيارات نشطة</h3>
            <p className="text-sm text-muted-foreground">ابدأ بإضافة سيارة جديدة للورشة.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeCars.slice(0, 8).map(car => (
              <ActiveCarRow key={car.id} car={car} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, value, label, tone }) {
  return (
    <div className="rounded-2xl bg-card border border-border/80 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tone}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="text-3xl font-black text-foreground leading-none">{value}</div>
      </div>
      <div className="text-xs font-bold text-muted-foreground mt-3">{label}</div>
    </div>
  );
}

function ActiveCarRow({ car }) {
  return (
    <div className="bg-card rounded-2xl border border-border/80 overflow-hidden shadow-sm">
      <Link to={`/cars/${car.id}`} className="block px-4 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-black text-base text-foreground truncate">{car.customer_name}</p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="font-mono font-bold text-sm bg-muted px-2 py-0.5 rounded-lg text-foreground">{car.plate_number}</span>
              <span className="text-xs text-muted-foreground">{car.car_type}{car.model ? ` ${car.model}` : ''}</span>
            </div>
          </div>
          <StatusBadge status={car.status} size="sm" />
        </div>
      </Link>
      <div className="border-t border-border/70 flex divide-x divide-x-reverse divide-border/70">
        <Link
          to={`/cars/${car.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-primary hover:bg-accent transition-colors"
        >
          <CarIcon className="w-3.5 h-3.5" />
          فتح البطاقة
        </Link>
        <a
          href={`tel:${car.customer_phone}`}
          onClick={e => e.stopPropagation()}
          className="flex items-center justify-center px-5 py-2.5 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
        >
          <Phone className="w-4 h-4" />
        </a>
        <a
          href={buildWhatsAppUrl(car.customer_phone, `مرحباً ${car.customer_name}، نود إعلامكم بتحديث خاص بسيارتكم`)}
          target="_blank"
          rel="noreferrer"
          onClick={e => e.stopPropagation()}
          className="flex items-center justify-center px-5 py-2.5 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
