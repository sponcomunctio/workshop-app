import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, ExternalLink, Edit, Clock, Gauge, Copy, CheckCheck } from 'lucide-react';
import { formatDate, formatKm } from '@/lib/utils';
import StatusBadge from './StatusBadge';

export default function CarCard({ car }) {
  const [copied, setCopied] = useState(false);
  const carUrl = `${window.location.origin}/car/${car.unique_id}`;

  const handleCopy = async (e) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(carUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="bg-card rounded-2xl border border-border/80 shadow-sm overflow-hidden hover:border-primary/30 transition-colors">
      <Link to={`/cars/${car.id}`} className="block p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-black text-foreground text-base leading-tight truncate">{car.customer_name}</h3>
            <p className="text-sm text-muted-foreground mt-1 truncate">
              {car.car_type}{car.model ? ` • ${car.model}` : ''}{car.color ? ` • ${car.color}` : ''}
            </p>
          </div>
          <StatusBadge status={car.status} size="sm" />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <InfoPill label="اللوحة" value={car.plate_number} mono />
          {car.current_km ? (
            <InfoPill icon={Gauge} label="الممشى" value={formatKm(car.current_km)} />
          ) : (
            <InfoPill label="الممشى" value="غير مدخل" muted />
          )}
        </div>

        {car.last_visit && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3">
            <Clock className="w-3.5 h-3.5" />
            <span>آخر زيارة: {formatDate(car.last_visit)}</span>
          </div>
        )}
      </Link>

      <div className="border-t border-border/70 grid grid-cols-[1fr_auto_auto_auto] divide-x divide-x-reverse divide-border/70">
        <Link
          to={`/cars/${car.id}`}
          className="flex items-center justify-center gap-1.5 h-11 text-sm font-bold text-primary hover:bg-accent transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          فتح
        </Link>
        <Link
          to={`/cars/${car.id}/edit`}
          className="flex items-center justify-center w-12 h-11 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Edit car"
        >
          <Edit className="w-4 h-4" />
        </Link>
        <a
          href={`tel:${car.customer_phone}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-center w-12 h-11 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
          aria-label="Call customer"
        >
          <Phone className="w-4 h-4" />
        </a>
        <button
          onClick={handleCopy}
          className="flex items-center justify-center w-12 h-11 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Copy public link"
        >
          {copied ? <CheckCheck className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </article>
  );
}

function InfoPill({ icon: Icon, label, value, mono, muted }) {
  return (
    <div className="rounded-xl bg-muted/70 px-3 py-2 min-w-0">
      <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
        {Icon && <Icon className="w-3.5 h-3.5" />}
        {label}
      </div>
      <div className={`mt-0.5 text-sm font-black truncate ${mono ? 'font-mono tracking-wide' : ''} ${muted ? 'text-muted-foreground' : 'text-foreground'}`}>
        {value}
      </div>
    </div>
  );
}
