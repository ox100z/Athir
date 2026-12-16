export interface CreateAssetInput {
  registryNumber: string;
  titleAr: string;
  descriptionAr?: string;
  era: string;
  category: 'ARCHITECTURAL' | 'INSCRIPTION' | 'ARTIFACT' | 'SITE_ZONE';
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  model3dUrl?: string;
  siteId: string;
}

export interface SendTelemetryInput {
  hardwareId: string;
  metricName: string;
  value: number;
  unit: string;
  batteryLevel?: number;
}

export interface UpdateAlertInput {
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'FALSE_POSITIVE';
  resolutionNote?: string;
}

export const heritageApi = {
  async login(email: string, password: string) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل تسجيل الدخول');
    return json.user;
  },

  async logout() {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
  },

  async getCurrentUser() {
    const res = await fetch('/api/auth/me', {
      cache: 'no-store',
      credentials: 'include',
    });
    if (res.status === 401) return null;
    const json = await res.json();
    return json.authenticated ? json.actor : null;
  },

  async listSites() {
    const res = await fetch('/api/sites', { cache: 'no-store', credentials: 'include' });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل جلب المواقع الأثرية');
    return json.data;
  },

  async listAssets(siteId?: string) {
    const query = siteId ? `?siteId=${encodeURIComponent(siteId)}` : '';
    const res = await fetch(`/api/assets${query}`, { cache: 'no-store', credentials: 'include' });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل جلب الأصول الأثرية');
    return json.data;
  },

  async createAsset(input: CreateAssetInput) {
    const res = await fetch('/api/assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل تسجيل الأصل الأثري');
    return json.data;
  },

  async listAlerts(status?: string) {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await fetch(`/api/alerts${query}`, { cache: 'no-store', credentials: 'include' });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل جلب التنبيهات');
    return json.data;
  },

  async sendTelemetry(input: SendTelemetryInput) {
    const res = await fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل إرسال قراءة الحساس');
    return json;
  },

  async updateAlert(alertId: string, input: UpdateAlertInput) {
    const res = await fetch(`/api/alerts/${encodeURIComponent(alertId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل تحديث حالة التنبيه');
    return json.data;
  },

  async verifyAuditChain() {
    const res = await fetch('/api/audit/verify', { cache: 'no-store', credentials: 'include' });
    const json = await res.json();
    if (!res.ok && res.status !== 409) throw new Error(json.error || 'فشل التحقق من سلسلة التدقيق');
    return json;
  },
};

export interface CreateSurveyInput {
  assetId: string;
  notes: string;
  latitude?: number;
  longitude?: number;
}

export const surveyApi = {
  async list() {
    const res = await fetch('/api/surveys', { cache: 'no-store', credentials: 'include' });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل جلب المسوح');
    return json.data;
  },
  async create(input: CreateSurveyInput) {
    const res = await fetch('/api/surveys', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(input) });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل حفظ المسح');
    return json.data;
  },
  async transition(id: string, status: string, reviewNote?: string) {
    const res = await fetch(`/api/surveys/${encodeURIComponent(id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ status, reviewNote }) });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'فشل تحديث حالة المسح');
    return json.data;
  },
};
