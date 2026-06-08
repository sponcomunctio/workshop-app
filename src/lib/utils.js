import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function generateUniqueId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function getStatusColor(status) {
  const colors = {
    'داخل الورشة': 'status-workshop',
    'قيد الفحص': 'status-inspection',
    'بانتظار قطع': 'status-waiting',
    'جاري الإصلاح': 'status-repair',
    'جاهزة للتسليم': 'status-ready',
    'تم التسليم': 'status-delivered',
  };
  return colors[status] || 'status-workshop';
}

export function getStatusBadgeVariant(status) {
  const variants = {
    'داخل الورشة': 'blue',
    'قيد الفحص': 'yellow',
    'بانتظار قطع': 'orange',
    'جاري الإصلاح': 'purple',
    'جاهزة للتسليم': 'green',
    'تم التسليم': 'gray',
  };
  return variants[status] || 'blue';
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return date.toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatKm(km) {
  if (!km) return '—';
  return Number(km).toLocaleString('ar-SA') + ' كم';
}

export function getDaysUntilMaintenance(dateString) {
  if (!dateString) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maintenanceDate = new Date(dateString);
  maintenanceDate.setHours(0, 0, 0, 0);
  const diffTime = maintenanceDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function getMaintenanceStatus(dateString) {
  const days = getDaysUntilMaintenance(dateString);
  if (days === null) return null;
  if (days < 0) return { type: 'overdue', label: `متأخر ${Math.abs(days)} يوم`, color: 'text-red-600' };
  if (days === 0) return { type: 'today', label: 'مستحق اليوم', color: 'text-orange-600' };
  if (days <= 7) return { type: 'soon', label: `بعد ${days} أيام`, color: 'text-yellow-600' };
  return { type: 'upcoming', label: `بعد ${days} يوم`, color: 'text-green-600' };
}

export function buildWhatsAppUrl(phone, message) {
  const cleaned = phone.replace(/\D/g, '');
  const withCountry = cleaned.startsWith('0') ? '966' + cleaned.slice(1) : cleaned;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${withCountry}?text=${encoded}`;
}