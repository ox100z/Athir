'use client';

import React, { useState } from 'react';
import { heritageApi } from '@/lib/api-client';

export function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('admin@turath-guard.sa');
  const [password, setPassword] = useState('Admin@2026!');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await heritageApi.login(email, password);
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'فشل تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div dir="rtl" className="mx-auto max-w-md rounded-2xl border border-[#3A3234] bg-[#231F20] p-6 text-[#FAF8F5] shadow-xl">
      <div className="mb-4 flex items-center justify-between border-b border-[#3A3234] pb-3">
        <div>
          <h2 className="text-xl font-bold text-[#FAF8F5]">تسجيل الدخول — أثَرْ</h2>
          <p className="text-xs text-[#C89D54]">ATHAR Heritage Digitization & Protection</p>
        </div>
        <span className="rounded-lg bg-[#A32B38]/20 px-2.5 py-1 text-xs font-semibold text-[#E58E98]">
          بوابة الصون
        </span>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-[#A32B38] bg-[#A32B38]/20 px-3 py-2 text-xs text-[#FADBD8]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs text-[#D6CEC2]">البريد الإلكتروني</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-[#3A3234] bg-[#161314] px-3 py-2 text-sm text-[#FAF8F5] focus:border-[#C89D54] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#D6CEC2]">كلمة المرور</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-[#3A3234] bg-[#161314] px-3 py-2 text-sm text-[#FAF8F5] focus:border-[#C89D54] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#C89D54] px-4 py-2.5 text-sm font-bold text-[#231F20] transition hover:bg-[#D7B06A] disabled:opacity-50"
        >
          {loading ? 'جاري التحقق...' : 'دخول إلى المنصة'}
        </button>
      </form>

      <div className="mt-4 rounded-xl border border-[#3A3234] bg-[#161314]/70 p-3 text-xs text-[#B8AFA3]">
        <p className="font-semibold text-[#FAF8F5]">حسابات الاختبار الجاهزة:</p>
        <p className="mt-1">مسؤول النظام: admin@turath-guard.sa / Admin@2026!</p>
        <p>مشرف أمني: supervisor@turath-guard.sa / Supervisor@2026!</p>
        <p>باحث أثري: researcher@turath-guard.sa / Researcher@2026!</p>
      </div>
    </div>
  );
}
