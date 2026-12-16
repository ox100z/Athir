'use client';

import React, { useEffect, useState } from 'react';
import { surveyApi, CreateSurveyInput } from '@/lib/api-client';
import { UserRole, hasPermission } from '@/lib/rbac';

interface Survey { id: string; status: string; notes: string; reviewNote?: string | null; asset?: { titleAr: string; registryNumber: string } }
interface Props { role: UserRole; assets: { id: string; titleAr: string; registryNumber: string }[] }
const labels: Record<string, string> = { DRAFT: 'مسودة', IN_REVIEW: 'قيد المراجعة', CHANGES_REQUESTED: 'يتطلب تعديلاً', APPROVED: 'معتمد', REJECTED: 'مرفوض' };

export function FieldSurveysPanel({ role, assets }: Props) {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState<Record<string, string>>({});
  const [form, setForm] = useState<CreateSurveyInput>({ assetId: assets[0]?.id ?? '', notes: '' });
  const canCreate = hasPermission(role, 'surveys:create');
  const canReview = hasPermission(role, 'surveys:review');

  async function load() { try { setSurveys(await surveyApi.list()); } catch (e) { setError(e instanceof Error ? e.message : 'تعذر تحميل المسوح'); } }
  useEffect(() => { if (assets[0]?.id && !form.assetId) setForm((x) => ({ ...x, assetId: assets[0].id })); }, [assets, form.assetId]);
  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) { e.preventDefault(); setError(null); try { await surveyApi.create(form); setForm({ assetId: assets[0]?.id ?? '', notes: '' }); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'تعذر حفظ المسح'); } }
  async function transition(id: string, status: string) { setError(null); try { await surveyApi.transition(id, status, reviewNote[id]); setReviewNote((x) => ({ ...x, [id]: '' })); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'تعذر تحديث المسح'); } }

  return <section dir="rtl" className="space-y-5 rounded-2xl border border-[#3A3234] bg-[#231F20] p-6 text-[#FAF8F5]">
    <div><h2 className="text-lg font-bold">المسوح الميدانية والمراجعة</h2><p className="text-xs text-[#B8AFA3]">توثيق ميداني قابل للتتبع من المسودة حتى الاعتماد</p></div>
    {error && <div className="rounded-xl border border-[#A32B38] bg-[#A32B38]/20 px-4 py-3 text-sm text-[#FADBD8]">{error}</div>}
    {canCreate && <form onSubmit={create} className="grid gap-3 rounded-xl border border-[#3A3234] bg-[#161314] p-4 md:grid-cols-[1fr_2fr_auto]"><select required value={form.assetId} onChange={(e) => setForm({ ...form, assetId: e.target.value })} className="rounded-lg border border-[#3A3234] bg-[#231F20] px-3 py-2 text-sm">{assets.map((a) => <option key={a.id} value={a.id}>{a.titleAr} ({a.registryNumber})</option>)}</select><textarea required value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="ملاحظات الحالة الميدانية" className="min-h-10 rounded-lg border border-[#3A3234] bg-[#231F20] px-3 py-2 text-sm"/><button className="rounded-lg bg-[#C89D54] px-4 py-2 text-sm font-bold text-[#231F20]">حفظ مسودة</button></form>}
    <div className="space-y-3">{surveys.length === 0 ? <p className="text-sm text-[#B8AFA3]">لا توجد مسوح مسجلة بعد.</p> : surveys.map((s) => <div key={s.id} className="rounded-xl border border-[#3A3234] bg-[#161314] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">{s.asset?.titleAr}</p><p className="font-mono text-[11px] text-[#C89D54]">{s.asset?.registryNumber}</p></div><span className="rounded-md bg-[#C89D54]/15 px-2.5 py-1 text-xs font-bold text-[#E5C98E]">{labels[s.status] || s.status}</span></div><p className="mt-2 text-sm text-[#D6CEC2]">{s.notes}</p>{s.reviewNote && <p className="mt-2 rounded-lg bg-[#A32B38]/15 px-3 py-2 text-xs text-[#F5B7B1]">ملاحظة المراجع: {s.reviewNote}</p>}{(s.status === 'DRAFT' || s.status === 'CHANGES_REQUESTED') && role === 'RESEARCHER' && <button onClick={() => transition(s.id, 'IN_REVIEW')} className="mt-3 rounded-lg border border-[#C89D54] px-3 py-1.5 text-xs font-bold text-[#E5C98E]">إرسال للمراجعة</button>}{canReview && s.status === 'IN_REVIEW' && <div className="mt-3 flex flex-wrap gap-2"><input value={reviewNote[s.id] || ''} onChange={(e) => setReviewNote({ ...reviewNote, [s.id]: e.target.value })} placeholder="الملاحظة مطلوبة للتعديل أو الرفض" className="min-w-60 flex-1 rounded-lg border border-[#3A3234] bg-[#231F20] px-3 py-1.5 text-xs"/><button onClick={() => transition(s.id, 'APPROVED')} className="rounded-lg bg-[#8DAD73] px-3 py-1.5 text-xs font-bold text-[#171415]">اعتماد</button><button onClick={() => transition(s.id, 'CHANGES_REQUESTED')} className="rounded-lg border border-[#C89D54] px-3 py-1.5 text-xs font-bold text-[#E5C98E]">طلب تعديل</button><button onClick={() => transition(s.id, 'REJECTED')} className="rounded-lg border border-[#A32B38] px-3 py-1.5 text-xs font-bold text-[#F5B7B1]">رفض</button></div>}</div>)}</div>
  </section>;
}
