'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserRole } from '@/lib/rbac';
import { heritageApi } from '@/lib/api-client';
import { LoginForm } from '@/components/heritage/LoginForm';
import { AssetsPanel } from '@/components/heritage/AssetsPanel';
import { TelemetryAndAlertsPanel } from '@/components/heritage/TelemetryAndAlertsPanel';
import { AuditVerifierPanel } from '@/components/heritage/AuditVerifierPanel';

interface CurrentActor {
  actorId: string;
  role: UserRole;
  displayName: string;
}

export default function AtharHeritagePage() {
  const [actor, setActor] = useState<CurrentActor | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [sites, setSites] = useState<{ id: string; nameAr: string; code: string }[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [pageError, setPageError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    setPageError(null);
    try {
      const [sitesData, alertsData] = await Promise.all([
        heritageApi.listSites(),
        heritageApi.listAlerts(),
      ]);
      setSites(sitesData);
      setAlerts(alertsData);
    } catch (err: unknown) {
      setPageError(err instanceof Error ? err.message : 'فشل تحميل بيانات المنصة');
    }
  }, []);

  const checkSession = useCallback(async () => {
    const current = await heritageApi.getCurrentUser();
    setActor(current);
    setAuthChecked(true);
    if (current) {
      await loadDashboardData();
    }
  }, [loadDashboardData]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  async function handleLogout() {
    await heritageApi.logout();
    setActor(null);
    setSites([]);
    setAlerts([]);
  }

  if (!authChecked) {
    return (
      <main dir="rtl" className="flex min-h-screen items-center justify-center bg-[#161314] text-[#FAF8F5]">
        <p className="text-sm text-[#C89D54]">جاري التحقق من الجلسة...</p>
      </main>
    );
  }

  if (!actor) {
    return (
      <main dir="rtl" className="flex min-h-screen items-center justify-center bg-[#161314] px-4 py-12">
        <LoginForm onSuccess={checkSession} />
      </main>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#161314] px-4 py-8 text-[#FAF8F5]">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#3A3234] bg-[#231F20] p-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-2xl font-extrabold text-[#C89D54]">أثَرْ</span>
              <span className="text-sm font-semibold tracking-widest text-[#D6CEC2]">ATHAR</span>
            </div>
            <p className="mt-1 text-xs text-[#B8AFA3]">
              منصة رقمنة الآثار وحمايتها تقنياً — سجل موثوق ورصد ذكي
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-left">
              <p className="text-sm font-bold text-[#FAF8F5]">{actor.displayName}</p>
              <p className="font-mono text-xs text-[#8DAD73]">{actor.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-[#3A3234] bg-[#161314] px-3 py-1.5 text-xs text-[#FAF8F5] hover:border-[#A32B38]"
            >
              تسجيل الخروج
            </button>
          </div>
        </header>

        {pageError && (
          <div className="rounded-xl border border-[#A32B38] bg-[#A32B38]/20 px-4 py-3 text-sm text-[#FADBD8]">
            {pageError}
          </div>
        )}

        <AssetsPanel role={actor.role} sites={sites} onMutated={loadDashboardData} />

        <TelemetryAndAlertsPanel role={actor.role} alerts={alerts} onRefresh={loadDashboardData} />

        <AuditVerifierPanel />
      </div>
    </main>
  );
}
