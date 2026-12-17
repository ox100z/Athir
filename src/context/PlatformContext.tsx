'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type SurveyStatus = 'LOCAL_OFFLINE_DRAFT' | 'PENDING_REVIEW' | 'RETURNED_FOR_REVISION' | 'REJECTED' | 'APPROVED';
export type HeritageCategory = 'مبنى تراثي' | 'بنية مائية' | 'مسجد' | 'قصر تاريخي';
export type Condition = 'ممتاز' | 'جيد' | 'يحتاج متابعة' | 'حرج';

export interface Asset { id: string; name: string; category: HeritageCategory; location: string; status: 'APPROVED'; fingerprint: string; }
export interface Alert { id: string; title: string; site: string; metric: string; value: string; severity: 'HIGH' | 'MEDIUM'; status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED'; resolutionNote?: string; }
export interface AuditEntry { id: string; action: string; actor: string; entity: string; at: string; }

export interface Survey {
  id: string; assetId: string; assetName: string; category: HeritageCategory; location: string;
  latitude: number | null; longitude: number | null; condition: Condition; notes: string;
  photo: string; status: SurveyStatus; researcher: string; supervisorNote?: string; createdAt: string;
}

const ASSETS: Asset[] = [
  { id: 'asset-1', name: 'حصن ذي عين الرئيسي', category: 'مبنى تراثي', location: 'قرية ذي عين الأثرية، الباحة', status: 'APPROVED', fingerprint: 'sha256:8bd7…4af1' },
  { id: 'asset-2', name: 'مسجد قرية ذي عين التراثي', category: 'مسجد', location: 'قرية ذي عين الأثرية، الباحة', status: 'APPROVED', fingerprint: 'sha256:0c19…a821' },
  { id: 'asset-3', name: 'عين الماء الجارية وقنوات الري', category: 'بنية مائية', location: 'وادي ذي عين، الباحة', status: 'APPROVED', fingerprint: 'sha256:7d33…c902' },
  { id: 'asset-4', name: 'قصر بن رقوش التاريخي', category: 'قصر تاريخي', location: 'بني سار، الباحة', status: 'APPROVED', fingerprint: 'sha256:4a20…1be7' },
];

const ALERTS: Alert[] = [
  { id: 'alert-1', title: 'رطوبة نسبية مرتفعة', site: 'البرج الشمالي - ذي عين', metric: 'الرطوبة', value: '78%', severity: 'HIGH', status: 'ACTIVE' },
  { id: 'alert-2', title: 'حركة محيطية مرصودة', site: 'بوابة القرية الجنوبية', metric: 'حركة المحيط', value: 'مرصودة', severity: 'MEDIUM', status: 'ACTIVE' },
];
const AUDIT: AuditEntry[] = [
  { id: 'audit-1', action: 'تم اعتماد أصل', actor: 'م. عبدالله الغامدي', entity: 'حصن ذي عين الرئيسي', at: 'منذ 12 دقيقة' },
  { id: 'audit-2', action: 'تم إرسال مسح للمراجعة', actor: 'د. طارق الشهري', entity: 'مسجد قرية ذي عين التراثي', at: 'منذ 28 دقيقة' },
  { id: 'audit-3', action: 'تم تحديث قراءة حساس', actor: 'نظام المراقبة', entity: 'البرج الشمالي - ذي عين', at: 'منذ 41 دقيقة' },
];
const SURVEYS: Survey[] = [
  { id: 'survey-1', assetId: 'asset-1', assetName: 'حصن ذي عين الرئيسي', category: 'مبنى تراثي', location: 'قرية ذي عين الأثرية', latitude: 20.0471, longitude: 41.3638, condition: 'جيد', notes: 'تمت معاينة الواجهة الجنوبية. لا توجد مخاطر إنشائية عاجلة.', photo: 'heritage-stone', status: 'APPROVED', researcher: 'د. طارق الشهري', createdAt: '2026-12-10' },
  { id: 'survey-2', assetId: 'asset-2', assetName: 'مسجد قرية ذي عين التراثي', category: 'مسجد', location: 'قرية ذي عين الأثرية', latitude: 20.0476, longitude: 41.3642, condition: 'يحتاج متابعة', notes: 'رصد تشققات سطحية حول المدخل وتحتاج متابعة دورية.', photo: 'heritage-mosque', status: 'PENDING_REVIEW', researcher: 'د. طارق الشهري', createdAt: '2026-12-12' },
  { id: 'survey-3', assetId: 'asset-3', assetName: 'عين الماء الجارية وقنوات الري', category: 'بنية مائية', location: 'وادي ذي عين', latitude: 20.0464, longitude: 41.3629, condition: 'جيد', notes: 'التدفق مستقر والقنوات بحاجة إلى إزالة رواسب خفيفة.', photo: 'heritage-water', status: 'PENDING_REVIEW', researcher: 'د. طارق الشهري', createdAt: '2026-12-13' },
  { id: 'survey-4', assetId: 'asset-4', assetName: 'قصر بن رقوش التاريخي', category: 'قصر تاريخي', location: 'بني سار، الباحة', latitude: 20.102, longitude: 41.390, condition: 'يحتاج متابعة', notes: 'يحتاج توثيقاً إضافياً للسطح الشرقي.', photo: 'heritage-palace', status: 'RETURNED_FOR_REVISION', researcher: 'د. طارق الشهري', supervisorNote: 'يرجى إرفاق صورة للسطح الشرقي وتوضيح درجة التصدع.', createdAt: '2026-12-14' },
  { id: 'survey-5', assetId: 'asset-1', assetName: 'حصن ذي عين الرئيسي', category: 'مبنى تراثي', location: 'قرية ذي عين الأثرية', latitude: null, longitude: null, condition: 'حرج', notes: 'مسودة ميدانية محفوظة دون اتصال.', photo: 'heritage-stone', status: 'LOCAL_OFFLINE_DRAFT', researcher: 'د. طارق الشهري', createdAt: '2026-12-17' },
];

interface PlatformContextValue {
  assets: Asset[]; surveys: Survey[]; alerts: Alert[]; audit: AuditEntry[]; offline: boolean; delegatedAdmin: boolean; setOffline: (value: boolean) => void; setAlertStatus: (id: string, status: Alert['status'], note: string) => void; setDelegatedAdmin: (value: boolean) => void; resetDemoData: () => void;
  addSurvey: (survey: Omit<Survey, 'id' | 'createdAt'>) => void;
  updateSurvey: (id: string, patch: Partial<Survey>) => void;
  decideSurvey: (id: string, decision: 'APPROVED' | 'RETURNED_FOR_REVISION' | 'REJECTED', note?: string) => void;
}
const PlatformContext = createContext<PlatformContextValue | null>(null);
const STORAGE_KEY = 'athar-platform-state-v1';

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [assets, setAssets] = useState(ASSETS);
  const [surveys, setSurveys] = useState(SURVEYS);
  const [offline, setOfflineState] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>(ALERTS);
  const [audit, setAudit] = useState<AuditEntry[]>(AUDIT);
  const [delegatedAdmin, setDelegatedAdminState] = useState(false);

  useEffect(() => {
    try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); if (saved) { setAssets(saved.assets || ASSETS); setSurveys(saved.surveys || SURVEYS); setAlerts(saved.alerts || ALERTS); setAudit(saved.audit || AUDIT); setDelegatedAdminState(Boolean(saved.delegatedAdmin)); setOfflineState(Boolean(saved.offline)); } } catch { /* use seed */ }
  }, []);
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify({ assets, surveys, alerts, audit, offline, delegatedAdmin })); }, [assets, surveys, offline]);

  const setOffline = (value: boolean) => {
    setOfflineState(value);
    if (!value) setSurveys(current => current.map(s => s.status === 'LOCAL_OFFLINE_DRAFT' ? { ...s, status: 'PENDING_REVIEW' } : s));
  };
  const addSurvey = (survey: Omit<Survey, 'id' | 'createdAt'>) => setSurveys(current => [{ ...survey, id: `survey-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10), status: offline ? 'LOCAL_OFFLINE_DRAFT' : 'PENDING_REVIEW' }, ...current]);
  const updateSurvey = (id: string, patch: Partial<Survey>) => setSurveys(current => current.map(s => s.id === id ? { ...s, ...patch } : s));
  const setAlertStatus = (id: string, status: Alert['status'], note: string) => { const alert = alerts.find(a => a.id === id); if (!alert) return; setAlerts(current => current.map(a => a.id === id ? { ...a, status, resolutionNote: note } : a)); setAudit(current => [{ id: `audit-${Date.now()}`, action: status === 'RESOLVED' ? 'تم حل تنبيه' : 'تم تأكيد تنبيه', actor: 'المستخدم الحالي', entity: alert.site, at: 'الآن' }, ...current]); };
  const setDelegatedAdmin = (value: boolean) => { setDelegatedAdminState(value); setAudit(current => [{ id: `audit-${Date.now()}`, action: value ? 'منح تفويض إعدادات' : 'سحب تفويض إعدادات', actor: 'م. عبدالله الغامدي', entity: 'صلاحيات الإدارة', at: 'الآن' }, ...current]); };
  const resetDemoData = () => { setAssets(ASSETS); setSurveys(SURVEYS); setAlerts(ALERTS); setAudit(AUDIT); setDelegatedAdminState(false); setOfflineState(false); };
  const decideSurvey = (id: string, decision: 'APPROVED' | 'RETURNED_FOR_REVISION' | 'REJECTED', note?: string) => { setSurveys(current => current.map(s => s.id === id ? { ...s, status: decision, supervisorNote: note } : s)); if (decision === 'APPROVED') setAssets(current => current.some(a => a.id === id) ? current : current); };
  const value = useMemo(() => ({ assets, surveys, alerts, audit, offline, delegatedAdmin, setOffline, setAlertStatus, setDelegatedAdmin, resetDemoData, addSurvey, updateSurvey, decideSurvey }), [assets, surveys, alerts, audit, offline, delegatedAdmin]);
  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}
export function usePlatform() { const context = useContext(PlatformContext); if (!context) throw new Error('usePlatform must be used inside PlatformProvider'); return context; }
