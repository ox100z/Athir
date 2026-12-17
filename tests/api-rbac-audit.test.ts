import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getAssets, POST as postAsset } from '@/app/api/assets/route';
import { POST as postTelemetry } from '@/app/api/telemetry/route';
import { PATCH as patchAlert } from '@/app/api/alerts/[id]/route';
import { GET as verifyAudit } from '@/app/api/audit/verify/route';
import { prisma } from '@/lib/prisma';
import { sha256 } from '@/lib/crypto-audit';
import { hashSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

vi.mock('@/lib/prisma', () => ({
  prisma: {
    session: {
      findUnique: vi.fn(),
      delete: vi.fn(),
    },
    heritageAsset: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
    ioTSensor: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    telemetryReading: {
      create: vi.fn(),
    },
    securityAlert: {
      create: vi.fn(),
      update: vi.fn(),
    },
    auditLedger: {
      findFirst: vi.fn(),
      create: vi.fn(),
      findMany: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

function mockSessionForRole(role: 'RESEARCHER' | 'SECURITY_SUPERVISOR' | 'SYSTEM_ADMIN') {
  const rawToken = `token-${role}`;
  (prisma.session.findUnique as any).mockResolvedValue({
    id: `sess-${role}`,
    tokenHash: hashSessionToken(rawToken),
    expiresAt: new Date(Date.now() + 60_000),
    user: {
      id: `user-${role}`,
      nameAr: role,
      role,
      isActive: true,
    },
  });
  return rawToken;
}

function makeReq(url: string, method: string, rawToken: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Cookie: `${SESSION_COOKIE_NAME}=${rawToken}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe('ATHAR RBAC & Audit Chain Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('denies RESEARCHER from creating an asset with 403', async () => {
    const token = mockSessionForRole('RESEARCHER');
    const req = makeReq('http://localhost/api/assets', 'POST', token, {
      registryNumber: 'REG-999',
      titleAr: 'أثر تجريبي',
      era: 'قديم',
      category: 'ARTIFACT',
      siteId: 'site-1',
    });

    const res = await postAsset(req);
    expect(res.status).toBe(403);
  });

  it('allows SYSTEM_ADMIN to create an asset and records audit entry', async () => {
    const token = mockSessionForRole('SYSTEM_ADMIN');
    (prisma.heritageAsset.create as any).mockResolvedValue({
      id: 'asset-1',
      registryNumber: 'REG-999',
      titleAr: 'أثر تجريبي',
    });
    (prisma.auditLedger.findFirst as any).mockResolvedValue(null);
    (prisma.auditLedger.create as any).mockResolvedValue({ id: 'audit-1' });

    const req = makeReq('http://localhost/api/assets', 'POST', token, {
      registryNumber: 'REG-999',
      titleAr: 'أثر تجريبي',
      era: 'قديم',
      category: 'ARTIFACT',
      siteId: 'site-1',
    });

    const res = await postAsset(req);
    expect(res.status).toBe(201);
    expect(prisma.auditLedger.create).toHaveBeenCalledTimes(1);
  });

  it('denies RESEARCHER from sending telemetry and updating alerts', async () => {
    const token = mockSessionForRole('RESEARCHER');
    const telRes = await postTelemetry(
      makeReq('http://localhost/api/telemetry', 'POST', token, {
        hardwareId: 'SENS-1',
        metricName: 'vibration_hz',
        value: 2.5,
        unit: 'Hz',
      })
    );
    expect(telRes.status).toBe(403);

    const alertRes = await patchAlert(
      makeReq('http://localhost/api/alerts/alert-1', 'PATCH', token, { status: 'RESOLVED' }),
      { params: Promise.resolve({ id: 'alert-1' }) }
    );
    expect(alertRes.status).toBe(403);
  });

  it('verifies a valid SHA-256 hash chain and detects tampering with 409', async () => {
    const token = mockSessionForRole('SECURITY_SUPERVISOR');
    const seq = 1;
    const action = 'ASSET_REGISTERED';
    const entityType = 'HeritageAsset';
    const entityId = 'asset-1';
    const actorId = 'user-SYSTEM_ADMIN';
    const payloadHash = sha256(JSON.stringify({ registryNumber: 'REG-999' }));
    const previousHash = '0'.repeat(64);
    const currentHash = sha256(
      `${seq}|${action}|${entityType}|${entityId}|${actorId}|${payloadHash}|${previousHash}`
    );

    (prisma.auditLedger.findMany as any).mockResolvedValueOnce([
      {
        id: 'a1',
        sequence: seq,
        action,
        entityType,
        entityId,
        actorId,
        payloadHash,
        previousHash,
        currentHash,
      },
    ]);

    const okRes = await verifyAudit(makeReq('http://localhost/api/audit/verify', 'GET', token));
    expect(okRes.status).toBe(200);

    (prisma.auditLedger.findMany as any).mockResolvedValueOnce([
      {
        id: 'a1',
        sequence: seq,
        action: 'TAMPERED_ACTION',
        entityType,
        entityId,
        actorId,
        payloadHash,
        previousHash,
        currentHash,
      },
    ]);

    const tamperedRes = await verifyAudit(makeReq('http://localhost/api/audit/verify', 'GET', token));
    expect(tamperedRes.status).toBe(409);
  });

  it('allows SECURITY_SUPERVISOR to read assets', async () => {
    const token = mockSessionForRole('SECURITY_SUPERVISOR');
    (prisma.heritageAsset.findMany as any).mockResolvedValue([]);
    const res = await getAssets(makeReq('http://localhost/api/assets', 'GET', token));
    expect(res.status).toBe(200);
  });
});
