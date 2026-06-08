import { Car } from '@/api/db';

import React, { useState, useEffect } from 'react';

import { Calendar, AlertTriangle, Clock, CheckCircle, Phone } from 'lucide-react';
import { formatDate, formatKm, getMaintenanceStatus } from '@/lib/utils';
import { Link } from 'react-router-dom';
import WhatsAppReminderButton from '@/components/WhatsAppReminderButton';

export default function Maintenance() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Car.list('-next_maintenance_date', 500).then(data => {
      setCars(data.filter(c => c.next_maintenance_date));
      setLoading(false);
    });
  }, []);

  const overdue = cars.filter(c => {
    const s = getMaintenanceStatus(c.next_maintenance_date);
    return s?.type === 'overdue';
  });

  const today = cars.filter(c => {
    const s = getMaintenanceStatus(c.next_maintenance_date);
    return s?.type === 'today';
  });

  const soon = cars.filter(c => {
    const s = getMaintenanceStatus(c.next_maintenance_date);
    return s?.type === 'soon';
  });

  const upcoming = cars.filter(c => {
    const s = getMaintenanceStatus(c.next_maintenance_date);
    return s?.type === 'upcoming';
  });

  if (loading) {
    return (
      <div className="px-4 pt-5">
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-muted rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-5 pb-6">
      <h1 className="text-xl font-black text-foreground mb-5">الصيانة القادمة</h1>

      {cars.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-foreground mb-1">لا توجد مواعيد صيانة</h3>
          <p className="text-sm text-muted-foreground">أضف مواعيد صيانة للسيارات لمتابعتها هنا</p>
        </div>
      )}

      {overdue.length > 0 && (
        <MaintenanceSection
          title="متأخرة"
          icon={<AlertTriangle className="w-5 h-5" />}
          color="text-red-600"
          bgColor="bg-red-100 dark:bg-red-900/20"
          cars={overdue}
        />
      )}

      {today.length > 0 && (
        <MaintenanceSection
          title="مستحقة اليوم"
          icon={<Clock className="w-5 h-5" />}
          color="text-orange-600"
          bgColor="bg-orange-100 dark:bg-orange-900/20"
          cars={today}
        />
      )}

      {soon.length > 0 && (
        <MaintenanceSection
          title="قريباً (خلال 7 أيام)"
          icon={<Calendar className="w-5 h-5" />}
          color="text-yellow-600"
          bgColor="bg-yellow-100 dark:bg-yellow-900/20"
          cars={soon}
        />
      )}

      {upcoming.length > 0 && (
        <MaintenanceSection
          title="قادمة"
          icon={<CheckCircle className="w-5 h-5" />}
          color="text-green-600"
          bgColor="bg-green-100 dark:bg-green-900/20"
          cars={upcoming}
        />
      )}
    </div>
  );
}

function MaintenanceSection({ title, icon, color, bgColor, cars }) {
  return (
    <div className="mb-6">
      <div className={`flex items-center gap-2 px-3 py-2 rounded-xl mb-3 ${bgColor} ${color}`}>
        {icon}
        <span className="font-bold text-sm">{title}</span>
        <span className="mr-auto font-bold text-lg">{cars.length}</span>
      </div>
      <div className="space-y-3">
        {cars.map(car => (
          <MaintenanceCarCard key={car.id} car={car} />
        ))}
      </div>
    </div>
  );
}

function MaintenanceCarCard({ car }) {
  const status = getMaintenanceStatus(car.next_maintenance_date);
  const kmRemaining = car.next_maintenance_km && car.current_km
    ? car.next_maintenance_km - car.current_km
    : null;

  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="font-bold text-foreground text-sm">{car.customer_name}</h3>
          <p className="text-xs text-muted-foreground">{car.car_type} • {car.plate_number}</p>
        </div>
        {status && <span className={`text-xs font-bold ${status.color}`}>{status.label}</span>}
      </div>

      <div className="space-y-1 mb-3">
        <p className="text-sm text-muted-foreground">
          موعد الصيانة: <span className="font-semibold text-foreground">{formatDate(car.next_maintenance_date)}</span>
        </p>
        {kmRemaining !== null && (
          <p className={`text-sm font-semibold ${kmRemaining <= 0 ? 'text-red-500' : 'text-orange-500'}`}>
            {kmRemaining <= 0
              ? `⚠️ تجاوز الكيلومترات بـ ${formatKm(Math.abs(kmRemaining))}`
              : `🛣️ متبقي ${formatKm(kmRemaining)} للصيانة`}
          </p>
        )}
      </div>

      <div className="flex gap-2">
        <Link
          to={`/cars/${car.id}`}
          className="flex-1 flex items-center justify-center h-9 rounded-xl bg-primary/10 text-primary text-xs font-semibold"
        >
          فتح البطاقة
        </Link>
        <a
          href={`tel:${car.customer_phone}`}
          className="flex items-center justify-center w-9 h-9 rounded-xl bg-green-100 dark:bg-green-900/20 text-green-600"
        >
          <Phone className="w-4 h-4" />
        </a>
        <WhatsAppReminderButton car={car} size="sm" label="" />
      </div>
    </div>
  );
}