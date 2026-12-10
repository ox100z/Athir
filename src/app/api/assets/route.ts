import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recordImmutableAudit, sha256 } from '@/lib/crypto-audit';
import { requirePermission } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { errorResponse } = await requirePermission(req, 'assets:read');
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const siteId = searchParams.get('siteId');

  const assets = await prisma.heritageAsset.findMany({
    where: siteId ? { siteId } : undefined,
    include: { site: { select: { nameAr: true, code: true, region: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ success: true, data: assets });
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requirePermission(req, 'assets:create');
  if (errorResponse || !actor) return errorResponse!;

  try {
    const body = await req.json();
    const { registryNumber, titleAr, descriptionAr, era, category, riskLevel, model3dUrl, siteId } = body;

    if (!registryNumber || !titleAr || !era || !category || !siteId) {
      return NextResponse.json({ success: false, error: 'الحقول الأساسية مطلوبة' }, { status: 400 });
    }

    const digitalFingerprint = sha256(`${registryNumber}:${titleAr}:${model3dUrl ?? 'NO_MODEL'}:${Date.now()}`);

    const asset = await prisma.heritageAsset.create({
      data: {
        registryNumber,
        titleAr,
        descriptionAr,
        era,
        category,
        riskLevel: riskLevel ?? 'LOW',
        model3dUrl,
        digitalFingerprint,
        siteId,
      },
    });

    await recordImmutableAudit({
      action: 'ASSET_REGISTERED',
      entityType: 'HeritageAsset',
      entityId: asset.id,
      actorId: actor.actorId,
      payload: { registryNumber, digitalFingerprint, siteId, role: actor.role },
    });

    return NextResponse.json({ success: true, data: asset }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'خطأ داخلي في الخادم';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
