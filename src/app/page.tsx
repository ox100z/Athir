'use client';

import React, { useEffect, useState } from 'react';
import { LandingShowcase } from '@/components/heritage/LandingShowcase';

interface SessionUser {
  id: string;
  email: string;
  nameAr: string;
  role: 'RESEARCHER' | 'SECURITY_SUPERVISOR' | 'SYSTEM_ADMIN';
}

export default function HomePage() {
  const [showPortal, setShowPortal] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(false);

  // بيانات نموذج تسجيل الدخول
  const [email, setEmail] = useState('admin@turath-guard.sa');
  const [password, setPassword] = useState('Admin@2026!');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadCurrentUser = async () => {
    setCheckingSession(true);
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setCheckingSession(false);
    }
  };

  useEffect(() => {
    if (showPortal) {
      loadCurrentUser();
    }
  }, [showPortal]);

  const handleEnterPortal = () => {
    setShowPortal(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || 'بيانات الدخول غير صحيحة');
      } else {
        setUser(data.user ?? { id: 'session', email, nameAr: 'مستخدم المنصة', role: 'SYSTEM_ADMIN' });
      }
    } catch {
      setErrorMsg('تعذر الاتصال بالخادم، حاول مرة أخرى');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
  };

  // عرض صفحة الهبوط التفاعلية افتراضياً
  if (!showPortal) {
    return <LandingShowcase onEnterPortal={handleEnterPortal} portalHref="#portal" />;
  }

  return (
    <div id="portal" dir="rtl" className="min-h-screen bg-[#171415] text-[#FAF8F5]">
      {/* شريط علوي للعودة إلى صفحة الهبوط */}
      <div className="border-b border-[#3A3234] bg-[#231F20] px-5 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base font-extrabold text-[#FAF8F5]">أثَرْ</span>
            <span className="font-mono text-xs text-[#C89D54]">ATHAR PORTAL</span>
          </div>
          <button
            type="button"
            onClick={() => setShowPortal(false)}
            className="rounded-lg border border-[#3A3234] px-3 py-1.5 text-xs text-[#D6CEC2] transition hover:border-[#C89D54] hover:text-[#FAF8F5]"
          >
            العودة إلى صفحة الهبوط
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-5 py-12">
        {checkingSession ? (
          <div className="rounded-2xl border border-[#3A3234] bg-[#231F20] p-8 text-center text-sm text-[#D6CEC2]">
            جاري التحقق من الجلسة...
          </div>
        ) : user ? (
          <div className="space-y-6 rounded-2xl border border-[#3A3234] bg-[#231F20] p-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#3A3234] pb-4">
              <div>
                <span className="rounded-md bg-[#8DAD73]/20 px-2.5 py-1 text-xs font-bold text-[#CBE0B8]">
                  جلسة نشطة • {user.role}
                </span>
                <h1 className="mt-2 text-2xl font-extrabold text-[#FAF8F5]">
                  مرحباً بك، {user.nameAr}
                </h1>
                <p className="text-xs text-[#B8AFA3]">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-[#A32B38] px-4 py-2 text-xs font-bold text-[#F5B7B1] transition hover:bg-[#A32B38]/20"
              >
                تسجيل الخروج
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#3A3234] bg-[#171415] p-4">
                <p className="text-xs text-[#C89D54]">المواقع والأصول</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#FAF8F5]">/api/sites • /api/assets</p>
              </div>
              <div className="rounded-xl border border-[#3A3234] bg-[#171415] p-4">
                <p className="text-xs text-[#8DAD73]">الحساسات والتنبيهات</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#FAF8F5]">/api/telemetry • /api/alerts</p>
              </div>
              <div className="rounded-xl border border-[#3A3234] bg-[#171415] p-4">
                <p className="text-xs text-[#E58E98]">سلسلة التدقيق</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#FAF8F5]">/api/audit/verify</p>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleLoginSubmit}
            className="mx-auto max-w-md space-y-5 rounded-2xl border border-[#3A3234] bg-[#231F20] p-7 shadow-2xl"
          >
            <div className="text-center">
              <p className="font-mono text-xs tracking-widest text-[#C89D54]">ATHAR • الباحة وذي عين</p>
              <h1 className="mt-1 text-2xl font-extrabold text-[#FAF8F5]">تسجيل الدخول — أثَرْ</h1>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-[#A32B38] bg-[#A32B38]/20 px-4 py-2.5 text-center text-xs font-semibold text-[#F5B7B1]">
                {errorMsg}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#D6CEC2]">البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-[#3A3234] bg-[#171415] px-3.5 py-2.5 text-sm text-[#FAF8F5] focus:border-[#C89D54] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#D6CEC2]">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-[#3A3234] bg-[#171415] px-3.5 py-2.5 text-sm text-[#FAF8F5] focus:border-[#C89D54] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#C89D54] py-3 text-sm font-extrabold text-[#231F20] transition hover:bg-[#D7B06A] disabled:opacity-60"
            >
              {submitting ? 'جاري الدخول...' : 'دخول إلى المنصة'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
