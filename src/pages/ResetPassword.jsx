import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) { setError(error.message); setLoading(false); return; }
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" dir="rtl">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-xl font-black">كلمة مرور جديدة</h1>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
          placeholder="كلمة المرور الجديدة"
          className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={loading}
          className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold text-sm disabled:opacity-60">
          {loading ? 'جاري الحفظ...' : 'حفظ كلمة المرور'}
        </button>
      </form>
    </div>
  );
}
