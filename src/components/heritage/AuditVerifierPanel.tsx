'use client';

import React, { useState } from 'react';
import { heritageApi } from '@/lib/api-client';

interface AuditVerificationResponse {
  valid: boolean;
  totalVerifiedRecords?: number;
  latestHash?: string;
  tamperedAtSequence?: number;
  reason?: string;
}

export function AuditVerifierPanel() {
  const [result, setResult] = useState<AuditVerificationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  async function runVerification() {
    setLoading(true);
    try {
      const data = await heritageApi.verifyAuditChain();
      setResult(data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section dir="rtl" className="space-y-4 rounded-2xl border border-[#3A3234] bg-[#231F20] p-6 text-[#FAF8F5]">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">سجل التدقيق والتحقق التشفيري (Hash Chain)</h2>
          <p className="text-xs text-[#B8AFA3]">يتحقق من سلامة تسلسل التجزئة SHA-256 لجميع العمليات</p>
        </div>
        <button
          type="button"
          onClick={runVerification}
          disabled={loading}
          className="rounded-lg bg-[#A32B38] px-4 py-2 text-sm font-semibold text-[#FAF8F5] hover:bg-[#B83240] disabled:opacity-50"
        >
          {loading ? 'جاري الفحص...' : 'تشغيل فحص السلامة'}
        </button>
      </div>

      {result && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            result.valid
              ? 'border-[#8DAD73] bg-[#8DAD73]/15 text-[#E2F0D6]'
              : 'border-[#A32B38] bg-[#A32B38]/25 text-[#FADBD8]'
          }`}
        >
          <p className="font-bold">
            {result.valid
              ? 'السجل سليم ومترابط بالكامل'
              : `تنبيه تلاعب عند التسلسل #${result.tamperedAtSequence}`}
          </p>
          {result.valid && (
            <p className="mt-1 font-mono text-xs opacity-90">
              عدد السجلات المفحوصة: {result.totalVerifiedRecords} | آخر تجزئة: {result.latestHash}
            </p>
          )}
          {!result.valid && <p className="mt-1 text-xs">{result.reason}</p>}
        </div>
      )}
    </section>
  );
}
