import React from 'react';
import { cn } from '@/lib/utils';

const statusConfig = {
  'داخل الورشة': { bg: 'bg-sky-50 dark:bg-sky-950/40', text: 'text-sky-700 dark:text-sky-300', dot: 'bg-sky-500' },
  'قيد الفحص': { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', dot: 'bg-amber-500' },
  'بانتظار قطع': { bg: 'bg-orange-50 dark:bg-orange-950/40', text: 'text-orange-700 dark:text-orange-300', dot: 'bg-orange-500' },
  'جاري الإصلاح': { bg: 'bg-violet-50 dark:bg-violet-950/40', text: 'text-violet-700 dark:text-violet-300', dot: 'bg-violet-500' },
  'جاهزة للتسليم': { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
  'تم التسليم': { bg: 'bg-slate-100 dark:bg-slate-800/70', text: 'text-slate-600 dark:text-slate-300', dot: 'bg-slate-400' },
};

export default function StatusBadge({ status, size = 'md' }) {
  const config = statusConfig[status] || statusConfig['داخل الورشة'];
  const sizeClasses = size === 'sm' ? 'text-[11px] px-2 py-1' : 'text-sm px-3 py-1.5';

  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full font-bold whitespace-nowrap', config.bg, config.text, sizeClasses)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
      {status}
    </span>
  );
}
