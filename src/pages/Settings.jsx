import { WorkshopSettings } from '@/api/db';

import React, { useState, useEffect } from 'react';

import { useTheme } from '@/lib/ThemeContext';
import { Sun, Moon, Check, Wrench, Phone, MessageCircle, MapPin, Lock, Image } from 'lucide-react';

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState({
    workshop_name: 'مجموعة النور غير لخدمات السيارات',
    phone: '',
    whatsapp: '',
    address: '',
    protected_password: '1234',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [settingsId, setSettingsId] = useState(null);

  useEffect(() => {
    WorkshopSettings.get().then(data => {
      if (data) {
        setSettings(data);
        setSettingsId(data.id);
      }
      setLoading(false);
    });
  }, []);

  const update = (k, v) => setSettings(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    await WorkshopSettings.upsert(settings);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-40"><div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" /></div>;
  }

  return (
    <div className="px-4 pt-5 pb-6" dir="rtl">
      <h1 className="text-xl font-black text-foreground mb-5">الإعدادات</h1>

      {/* Appearance */}
      <div className="bg-card border border-border rounded-2xl mb-5 overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/30">
          <h3 className="text-sm font-bold text-foreground">المظهر</h3>
        </div>
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {theme === 'dark' ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-primary" />}
              <div>
                <p className="text-sm font-semibold text-foreground">{theme === 'dark' ? 'الوضع الداكن' : 'الوضع الفاتح'}</p>
                <p className="text-xs text-muted-foreground">اضغط للتبديل</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className={`w-14 h-7 rounded-full transition-all ${theme === 'dark' ? 'bg-primary' : 'bg-muted'} relative`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-1 transition-all ${theme === 'dark' ? 'left-1' : 'right-1'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Workshop Info */}
      <div className="bg-card border border-border rounded-2xl mb-5 overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/30">
          <h3 className="text-sm font-bold text-foreground">معلومات الورشة</h3>
        </div>
        <div className="px-4 py-4 space-y-4">
          <SettingField
            icon={<Wrench className="w-4 h-4" />}
            label="اسم الورشة"
            value={settings.workshop_name}
            onChange={v => update('workshop_name', v)}
            placeholder="اسم الورشة"
          />
          <SettingField
            icon={<Phone className="w-4 h-4" />}
            label="رقم الهاتف"
            value={settings.phone}
            onChange={v => update('phone', v)}
            placeholder="05xxxxxxxx"
            type="tel"
          />
          <SettingField
            icon={<MessageCircle className="w-4 h-4" />}
            label="رقم الواتساب"
            value={settings.whatsapp}
            onChange={v => update('whatsapp', v)}
            placeholder="05xxxxxxxx"
            type="tel"
          />
          <SettingField
            icon={<MapPin className="w-4 h-4" />}
            label="العنوان"
            value={settings.address}
            onChange={v => update('address', v)}
            placeholder="عنوان الورشة"
          />
        </div>
      </div>

      {/* Security */}
      <div className="bg-card border border-border rounded-2xl mb-6 overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/30">
          <h3 className="text-sm font-bold text-foreground">الأمان</h3>
        </div>
        <div className="px-4 py-4">
          <SettingField
            icon={<Lock className="w-4 h-4" />}
            label="كلمة مرور الصفحات المحمية"
            value={settings.protected_password}
            onChange={v => update('protected_password', v)}
            placeholder="أدخل كلمة المرور"
            type="password"
          />
          <p className="text-xs text-muted-foreground mt-2">
            هذه الكلمة مطلوبة لعرض البيانات الكاملة عند فتح رابط السيارة
          </p>
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-bold text-base disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {saving ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : saved ? (
          <><Check className="w-5 h-5" /> تم الحفظ</>
        ) : (
          'حفظ الإعدادات'
        )}
      </button>

      {/* App Info */}
      <div className="text-center mt-6">
        <p className="text-xs text-muted-foreground">مجموعة النور غير لخدمات السيارات</p>
        <p className="text-xs text-muted-foreground">نظام إدارة الورشة v1.0</p>
      </div>
    </div>
  );
}

function SettingField({ icon, label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-semibold text-foreground mb-2">
        <span className="text-primary">{icon}</span>
        {label}
      </label>
      <input
        type={type}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}