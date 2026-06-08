import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent]   = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSent(true);
    setLoading(false);
  };

  if (sent) return (
    <div className="min-h-screen flex items-center justify-center px-4" dir="rtl">
      <div className="text-center">
        <p className="font-bold text-foreground mb-2">تم الإرسال ✅</p>
        <p className="text-sm text-muted-foreground">تحقق من بريدك الإلكتروني</p>
        <Link to="/login" className="text-primary text-sm mt-4 inline-block">← تسجيل الدخول</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center px-4" dir="rtl">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-xl font-black">استعادة كلمة المرور</h1>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
          placeholder="بريدك الإلكتروني"
          className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        <button type="submit" disabled={loading}
          className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold text-sm disabled:opacity-60">
          {loading ? 'جاري الإرسال...' : 'إرسال رابط الاستعادة'}
        </button>
        <Link to="/login" className="text-primary text-sm block text-center">← تسجيل الدخول</Link>
      </form>
    </div>
  );
}
