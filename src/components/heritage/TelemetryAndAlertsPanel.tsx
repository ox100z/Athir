'use client';

import React, { useState } from 'react';
import { heritageApi } from '@/lib/api-client';
import { UserRole, hasPermission } from '@/lib/rbac';

interface AlertItem {
  id: string;
  titleAr: string;
  detailsAr: string;
  severity: string;
  status: string;
}

interface TelemetryAndAlertsPanelProps {
  role: UserRole;
  alerts: AlertItem[];
  onRefresh: () => void;
}

export function TelemetryAndAlertsPanel({ role, alerts, onRefresh }: TelemetryAndAlertsPanelProps) {
  const [hardwareId, setHardwareId] = useState('SENS-VIB-ULA-09');
  const [metricName, setMetricName] = useState('vibration_hz');
  const [value, setValue] = useState('2.4');
  const [unit, setUnit] = useState('Hz');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canSendTelemetry = hasPermission(role, 'telemetry:write');
  const canUpdateAlert = hasPermission(role, 'alerts:update');

  async function handleSendReading(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      const res = await heritageApi.sendTelemetry({
        hardwareId,
        metricName,
        value: Number(value),
        unit,
      });
      setFeedback(
        res.alertTriggered
          ? 'تم تسجيل القراءة وتوليد تنبيه أمني/بيئي تلقائياً.'
          : 'تم تسجيل القراءة ضمن النطاق الآمن.'
      );
      onRefresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'فشل إرسال القراءة');
    }
  }

  async function handleResolveAlert(alertId: string, status: 'INVESTIGATING' | 'RESOLVED') {
    setError(null);
    setFeedback(null);
    try {
      await heritageApi.updateAlert(alertId, {
        status,
        resolutionNote: 'تمت المعالجة عبر مركز الرصد',
      });
      setFeedback('تم تحديث حالة التنبيه وتوثيقه في سجل التدقيق.');
      onRefresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'فشل تحديث التنبيه');
    }
  }

  return (
    <section dir="rtl" className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-2xl border border-[#3A3234] bg-[#231F20] p-6 text-[#FAF8F5]">
        <h2 className="text-lg font-bold">محاكاة قراءات الحساسات (IoT)</h2>

        {error && (
          <div className="rounded-xl border border-[#A32B38] bg-[#A32B38]/20 px-3 py-2 text-xs text-[#FADBD8]">
            {error}
          </div>
        )}
        {feedback && (
          <div className="rounded-xl border border-[#8DAD73] bg-[#8DAD73]/20 px-3 py-2 text-xs text-[#E2F0D6]">
            {feedback}
          </div>
        )}

        <form onSubmit={handleSendReading} className="space-y-3">
          <input
            value={hardwareId}
            onChange={(e) => setHardwareId(e.target.value)}
            placeholder="معرف الحساس"
            disabled={!canSendTelemetry}
            className="w-full rounded-lg border border-[#3A3234] bg-[#161314] px-3 py-2 text-sm disabled:opacity-50"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              value={metricName}
              onChange={(e) => setMetricName(e.target.value)}
              placeholder="المقياس"
              disabled={!canSendTelemetry}
              className="rounded-lg border border-[#3A3234] bg-[#161314] px-3 py-2 text-sm disabled:opacity-50"
            />
            <input
              type="number"
              step="0.01"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="القيمة"
              disabled={!canSendTelemetry}
              className="rounded-lg border border-[#3A3234] bg-[#161314] px-3 py-2 text-sm disabled:opacity-50"
            />
            <input
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="الوحدة"
              disabled={!canSendTelemetry}
              className="rounded-lg border border-[#3A3234] bg-[#161314] px-3 py-2 text-sm disabled:opacity-50"
            />
          </div>
          <button
            type="submit"
            disabled={!canSendTelemetry}
            className="w-full rounded-lg bg-[#C89D54] px-4 py-2 text-sm font-bold text-[#231F20] hover:bg-[#D7B06A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {canSendTelemetry ? 'إرسال القراءة' : 'يتطلب صلاحية مشرف أمني أو مسؤول نظام'}
          </button>
        </form>
      </div>

      <div className="space-y-4 rounded-2xl border border-[#3A3234] bg-[#231F20] p-6 text-[#FAF8F5]">
        <h2 className="text-lg font-bold">التنبيهات النشطة والمتابعة</h2>
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div key={alert.id} className="space-y-2 rounded-xl border border-[#3A3234] bg-[#161314] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{alert.titleAr}</span>
                <span className="rounded-full bg-[#A32B38]/30 px-2.5 py-0.5 text-xs text-[#F5B7B1]">
                  {alert.status}
                </span>
              </div>
              <p className="text-xs text-[#B8AFA3]">{alert.detailsAr}</p>
              {canUpdateAlert && alert.status !== 'RESOLVED' && (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleResolveAlert(alert.id, 'INVESTIGATING')}
                    className="rounded-lg border border-[#3A3234] bg-[#231F20] px-3 py-1 text-xs hover:border-[#C89D54]"
                  >
                    قيد التحقق
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolveAlert(alert.id, 'RESOLVED')}
                    className="rounded-lg bg-[#8DAD73] px-3 py-1 text-xs font-bold text-[#161314] hover:opacity-90"
                  >
                    إغلاق التنبيه
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
