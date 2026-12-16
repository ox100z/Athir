'use client';

import React, { useEffect, useState } from 'react';
import { HeroSection, MarqueeStrip, StatsSection, ParallaxGallerySection, ClosingCtaSection } from '@/components/heritage/landing-sections';
import { HorizontalFeaturesSection } from '@/components/heritage/horizontal-features';
import { Reveal } from '@/components/heritage/motion';
import { heritageApi } from '@/lib/api-client';
import { AssetsPanel } from '@/components/heritage/AssetsPanel';
import { AuditVerifierPanel } from '@/components/heritage/AuditVerifierPanel';
import { TelemetryAndAlertsPanel } from '@/components/heritage/TelemetryAndAlertsPanel';
import { FieldSurveysPanel } from '@/components/heritage/FieldSurveysPanel';
import { UserRole, hasPermission } from '@/lib/rbac';

interface SessionUser {
  id: string;
  email: string;
  nameAr: string;
  role: 'RESEARCHER' | 'SECURITY_SUPERVISOR' | 'SYSTEM_ADMIN';
}

interface SiteRecord {
  id: string;
  nameAr: string;
  code: string;
}

interface AssetRecord { id: string; titleAr: string; registryNumber: string }

interface AlertRecord {
  id: string;
  titleAr: string;
  detailsAr: string;
  severity: string;
  status: string;
}

export default function HomePage() {
  const [showPortal, setShowPortal] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(false);

  const [sites, setSites] = useState<SiteRecord[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);
  const [assets, setAssets] = useState<AssetRecord[]>([]);

  const [email, setEmail] = useState('admin@turath-guard.sa');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const role: UserRole = user?.role ?? 'RESEARCHER';

  const loadCurrentUser = async () => {
    setCheckingSession(true);
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? data.actor ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setCheckingSession(false);
    }
  };

  const loadPortalData = async () => {
    try {
      const [sitesData, alertsData, assetsData] = await Promise.all([
        heritageApi.listSites(),
        heritageApi.listAlerts(),
        heritageApi.listAssets(),
      ]);
      setSites(Array.isArray(sitesData) ? sitesData : []);
      setAlerts(Array.isArray(alertsData) ? alertsData : []);
      setAssets(Array.isArray(assetsData) ? assetsData : []);
    } catch {
      setSites([]);
      setAlerts([]);
    }
  };

  useEffect(() => {
    if (showPortal) {
      loadCurrentUser();
    }
  }, [showPortal]);

  useEffect(() => {
    if (user) {
      loadPortalData();
    }
  }, [user]);

  const handleEnterPortal = () => {
    setShowPortal(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0 });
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

  if (showPortal) {
    return (
      <div id="portal" dir="rtl" className="min-h-screen bg-[#171415] text-[#FAF8F5]">
        <div className="sticky top-0 z-40 border-b border-[#3A3234] bg-[#231F20]/95 px-5 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold text-[#FAF8F5]">أثَرْ</span>
              <span className="font-mono text-xs text-[#C89D54]">ATHAR PORTAL</span>
            </div>
            {user ? (
              <div className="flex items-center gap-3">
                <span className="hidden text-xs text-[#B8AFA3] sm:block">{user.nameAr}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl border border-[#A32B38] px-4 py-1.5 text-xs font-bold text-[#F5B7B1] transition hover:bg-[#A32B38]/20"
                >
                  تسجيل الخروج
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowPortal(false)}
                className="rounded-lg border border-[#3A3234] px-3 py-1.5 text-xs text-[#D6CEC2] transition hover:border-[#C89D54] hover:text-[#FAF8F5]"
              >
                العودة لصفحة الهبوط
              </button>
            )}
          </div>
        </div>

        <div className="mx-auto max-w-6xl space-y-6 px-5 py-8">
          {checkingSession ? (
            <div className="rounded-2xl border border-[#3A3234] bg-[#231F20] p-8 text-center text-sm text-[#D6CEC2]">
              جاري التحقق من الجلسة...
            </div>
          ) : user ? (
            <>
              <div className="rounded-2xl border border-[#3A3234] bg-[#231F20] p-5">
                <span className="rounded-md bg-[#8DAD73]/20 px-2.5 py-1 text-xs font-bold text-[#CBE0B8]">
                  جلسة نشطة • {user.role}
                </span>
                <h1 className="mt-2 text-xl font-extrabold text-[#FAF8F5]">
                  مرحباً بك، {user.nameAr}
                </h1>
                <p className="text-xs text-[#B8AFA3]">{user.email}</p>
              </div>
              <AssetsPanel role={role} sites={sites} onMutated={loadPortalData} />
              <TelemetryAndAlertsPanel role={role} alerts={alerts} onRefresh={loadPortalData} />
              <FieldSurveysPanel role={role} assets={assets} />
              <AuditVerifierPanel />
            </>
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

              <p className="text-center text-[11px] text-[#B8AFA3]">استخدم بيانات الحساب التي سلّمها لك مسؤول النظام.</p>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <main className="bg-[#161314]">
      <HeroSection onEnterPortal={handleEnterPortal} />
      <MarqueeStrip />
      <StatsSection />
      <HorizontalFeaturesSection />
      <ParallaxGallerySection />
      <ClosingCtaSection onEnterPortal={handleEnterPortal} />
      <footer className="border-t border-[#3A3234] bg-[#231F20] px-6 py-10 text-center sm:px-10" dir="rtl">
        <Reveal>
          <span className="text-sm font-extrabold text-[#FAF8F5]">أثَرْ</span>
          <span className="mx-2 font-mono text-[10px] tracking-widest text-[#C89D54]">ATHAR</span>
          <p className="mt-2 text-xs text-[#B8AFA3]">
            منصة صون ورقمنة التراث • الباحة وذي عين
          </p>
        </Reveal>
      </footer>
    </main>
  );
}
