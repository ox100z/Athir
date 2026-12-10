'use client';

import React, { useEffect, useState } from 'react';
import { heritageApi, CreateAssetInput } from '@/lib/api-client';
import { UserRole, hasPermission } from '@/lib/rbac';

interface AssetRecord {
  id: string;
  registryNumber: string;
  titleAr: string;
  era: string;
  digitalFingerprint: string;
  site?: { nameAr: string; code: string };
}

interface AssetsPanelProps {
  role: UserRole;
  sites: { id: string; nameAr: string; code: string }[];
  onMutated: () => void;
}

export function AssetsPanel({ role, sites, onMutated }: AssetsPanelProps) {
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<CreateAssetInput>({
    registryNumber: '',
    titleAr: '',
    era: '',
    category: 'ARCHITECTURAL',
    riskLevel: 'LOW',
    model3dUrl: '',
    siteId: sites[0]?.id ?? '',
  });

  useEffect(() => {
    if (sites[0]?.id && !form.siteId) {
      setForm((prev) => ({ ...prev, siteId: sites[0].id }));
    }
  }, [sites, form.siteId]);

  async function loadAssets() {
    setLoading(true);
    setError(null);
    try {
      const data = await heritageApi.listAssets();
      setAssets(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'خطأ في جلب البيانات');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAssets();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await heritageApi.createAsset(form);
      setForm((prev) => ({ ...prev, registryNumber: '', titleAr: '', era: '', model3dUrl: '' }));
      await loadAssets();
      onMutated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'فشل تسجيل الأصل');
    }
  }

  const canCreate = hasPermission(role, 'assets:create');

  return (
    <section dir="rtl" className="space-y-5 rounded-2xl border border-[#3A3234] bg-[#231F20] p-6 text-[#FAF8F5]">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">السجل الرقمي للأصول الأثرية</h2>
          <p className="text-xs text-[#B8AFA3]">توثيق القطع والمواقع وبصماتها الرقمية SHA-256</p>
        </div>
        <button
          type="button"
          onClick={loadAssets}
          className="rounded-lg border border-[#3A3234] bg-[#161314] px-3 py-1.5 text-xs hover:border-[#C89D54]"
        >
          تحديث السجل
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#A32B38] bg-[#A32B38]/20 px-4 py-3 text-sm text-[#FADBD8]">
          {error}
        </div>
      )}

      {canCreate ? (
        <form onSubmit={handleSubmit} className="grid gap-3 rounded-xl border border-[#3A3234] bg-[#161314] p-4 md:grid-cols-3">
          <input
            required
            placeholder="رقم السجل (مثال: REG-2026-00500)"
            value={form.registryNumber}
            onChange={(e) => setForm({ ...form, registryNumber: e.target.value })}
            className="rounded-lg border border-[#3A3234] bg-[#231F20] px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="اسم الأصل الأثري"
            value={form.titleAr}
            onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
            className="rounded-lg border border-[#3A3234] bg-[#231F20] px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="الحقبة التاريخية"
            value={form.era}
            onChange={(e) => setForm({ ...form, era: e.target.value })}
            className="rounded-lg border border-[#3A3234] bg-[#231F20] px-3 py-2 text-sm"
          />
          <select
            value={form.siteId}
            onChange={(e) => setForm({ ...form, siteId: e.target.value })}
            className="rounded-lg border border-[#3A3234] bg-[#231F20] px-3 py-2 text-sm"
          >
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameAr} ({s.code})
              </option>
            ))}
          </select>
          <input
            placeholder="رابط النموذج 3D (اختياري)"
            value={form.model3dUrl ?? ''}
            onChange={(e) => setForm({ ...form, model3dUrl: e.target.value })}
            className="rounded-lg border border-[#3A3234] bg-[#231F20] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#C89D54] px-4 py-2 text-sm font-bold text-[#231F20] hover:bg-[#D7B06A]"
          >
            تسجيل الأصل وتوليد البصمة
          </button>
        </form>
      ) : (
        <p className="rounded-xl border border-[#3A3234] bg-[#161314]/60 px-4 py-2.5 text-xs text-[#B8AFA3]">
          وضع الاستعراض فقط: تسجيل أصل جديد متاح لحساب <strong className="text-[#C89D54]">مسؤول النظام</strong>.
        </p>
      )}

      {loading ? (
        <p className="text-sm text-[#B8AFA3]">جاري تحميل الأصول...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-[#3A3234] text-xs text-[#B8AFA3]">
              <tr>
                <th className="py-2.5">رقم السجل</th>
                <th className="py-2.5">الأصل الأثري</th>
                <th className="py-2.5">الموقع</th>
                <th className="py-2.5">الحقبة</th>
                <th className="py-2.5">البصمة SHA-256</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3A3234]/60">
              {assets.map((asset) => (
                <tr key={asset.id}>
                  <td className="py-3 font-mono text-xs text-[#C89D54]">{asset.registryNumber}</td>
                  <td className="py-3 font-medium">{asset.titleAr}</td>
                  <td className="py-3 text-[#D6CEC2]">{asset.site?.nameAr}</td>
                  <td className="py-3 text-[#D6CEC2]">{asset.era}</td>
                  <td className="py-3 font-mono text-xs text-[#8DAD73]">
                    {asset.digitalFingerprint?.slice(0, 16)}...
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
