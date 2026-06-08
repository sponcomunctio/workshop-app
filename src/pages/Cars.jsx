import { Car } from '@/api/db';

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import { Plus, CarIcon, SlidersHorizontal } from 'lucide-react';
import CarCard from '@/components/CarCard';

const STATUS_FILTERS = ['الكل', 'داخل الورشة', 'قيد الفحص', 'بانتظار قطع', 'جاري الإصلاح', 'جاهزة للتسليم', 'تم التسليم'];

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('الكل');

  useEffect(() => {
    loadCars();
  }, []);

  const loadCars = async () => {
    const data = await Car.list('-created_at', 200);
    setCars(data);
    setLoading(false);
  };

  const filtered = activeFilter === 'الكل' ? cars : cars.filter(c => c.status === activeFilter);

  return (
    <div className="px-4 pt-5 pb-6" dir="rtl">
      <div className="rounded-2xl bg-card border border-border/80 p-4 shadow-sm mb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground font-bold">إدارة المركبات</p>
            <h1 className="text-2xl font-black text-foreground mt-1">السيارات</h1>
            <p className="text-sm text-muted-foreground mt-1">{cars.length} سيارة مسجلة في النظام</p>
          </div>
          <Link
            to="/add-car"
            className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 h-11 rounded-xl text-sm font-bold shadow-sm hover:bg-primary/90 transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            إضافة
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-muted-foreground shrink-0">
          <SlidersHorizontal className="w-4 h-4" />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
          {STATUS_FILTERS.map(status => (
            <button
              key={status}
              onClick={() => setActiveFilter(status)}
              className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                activeFilter === status
                  ? 'bg-accent text-accent-foreground border-primary/20'
                  : 'bg-card border-border/80 text-muted-foreground hover:text-foreground hover:border-primary/30'
              }`}
            >
              {status}
              {status !== 'الكل' && (
                <span className="mr-1 opacity-70">
                  {cars.filter(c => c.status === status).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        عرض {filtered.length} سيارة
      </p>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-card rounded-2xl border border-border/80 p-4 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/2 mb-2" />
              <div className="h-3 bg-muted rounded w-1/3" />
            </div>
          ))}
        </div>
      )}

      {!loading && (
        <div className="space-y-3">
          {filtered.map(car => (
            <CarCard key={car.id} car={car} onRefresh={loadCars} />
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-14 bg-card rounded-2xl border border-border/80 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <CarIcon className="w-7 h-7 text-muted-foreground" />
              </div>
              <h3 className="font-bold text-foreground mb-1">لا توجد سيارات</h3>
              <p className="text-sm text-muted-foreground">
                {activeFilter === 'الكل' ? 'لم تتم إضافة أي سيارة بعد' : `لا توجد سيارات في حالة "${activeFilter}"`}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
