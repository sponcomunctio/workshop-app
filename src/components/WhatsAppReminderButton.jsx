import React, { useState } from 'react';
import { MessageCircle, Check } from 'lucide-react';
import { buildWhatsAppUrl, formatDate, formatKm } from '@/lib/utils';

/**
 * Builds a smart WhatsApp reminder message based on km distance & date
 */
function buildReminderMessage(car) {
  const name = car.customer_name;
  const type = car.car_type;
  const plate = car.plate_number;
  const nextDate = car.next_maintenance_date ? formatDate(car.next_maintenance_date) : null;
  const currentKm = car.current_km;
  const nextKm = car.next_maintenance_km;

  // Calculate km remaining if both values exist
  let kmLine = '';
  if (currentKm && nextKm) {
    const remaining = nextKm - currentKm;
    if (remaining > 0) {
      kmLine = `\n• الكيلومترات المتبقية للصيانة: *${formatKm(remaining)}*`;
    } else {
      kmLine = `\n• ⚠️ تجاوزت الكيلومترات الموصى بها للصيانة بـ *${formatKm(Math.abs(remaining))}*`;
    }
  } else if (currentKm) {
    kmLine = `\n• العداد الحالي: *${formatKm(currentKm)}*`;
  }

  const dateLine = nextDate ? `\n• الموعد المحدد: *${nextDate}*` : '';

  return `السلام عليكم ${name} 🔧

نود تذكيركم بموعد الصيانة الدورية لسيارتكم:
• النوع: *${type}${car.model ? ` ${car.model}` : ''}*
• رقم اللوحة: *${plate}*${kmLine}${dateLine}

يسعدنا خدمتكم في أي وقت يناسبكم.
مجموعة النور غير لخدمات السيارات 🚗`;
}

export default function WhatsAppReminderButton({ car, size = 'md', label = 'إرسال تذكير' }) {
  const [sent, setSent] = useState(false);

  const handleClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const msg = buildReminderMessage(car);
    window.open(buildWhatsAppUrl(car.customer_phone, msg), '_blank');
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  const sizeClasses = size === 'sm'
    ? 'px-3 h-9 text-xs gap-1.5 rounded-xl'
    : 'px-4 h-11 text-sm gap-2 rounded-xl';

  return (
    <button
      onClick={handleClick}
      className={`flex items-center justify-center font-semibold transition-all active:scale-95
        ${sent
          ? 'bg-green-500 text-white'
          : 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/30'
        } ${sizeClasses}`}
    >
      {sent ? <Check className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
      {sent ? 'تم الإرسال' : label}
    </button>
  );
}