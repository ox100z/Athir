import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recordImmutableAudit } from '@/lib/crypto-audit';
import { requirePermission } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requirePermission(req, 'surveys:read');
  if (errorResponse) return errorResponse;
  const where = actor?.role === 'RESEARCHER' ? { submittedBy: actor.actorId } : {};
  const surveys = await prisma.fieldSurvey.findMany({
    where,
    include: { asset: { select: { id: true, titleAr: true, registryNumber: true } } },
    orderBy: { updatedAt: 'desc' },
  });
  return NextResponse.json({ success: true, data: surveys });
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requirePermission(req, 'surveys:create');
  if (errorResponse || !actor) return errorResponse;
  try {
    const body = await req.json();
    if (!body.assetId || !body.notes) {
      return NextResponse.json({ success: false, error: 'الأصل وملاحظات المسح مطلوبان' }, { status: 400 });
    }
    const survey = await prisma.fieldSurvey.create({
      data: {
        assetId: String(body.assetId),
        submittedBy: actor.actorId,
        notes: String(body.notes).trim(),
        latitude: body.latitude == null ? undefined : Number(body.latitude),
        longitude: body.longitude == null ? undefined : Number(body.longitude),
        photos: Array.isArray(body.photos) ? body.photos : undefined,
        status: 'DRAFT',
      },
      include: { asset: { select: { id: true, titleAr: true, registryNumber: true } } },
    });
    await recordImmutableAudit({ action: 'SURVEY_CREATED', entityType: 'FieldSurvey', entityId: survey.id, actorId: actor.actorId, payload: { assetId: survey.assetId } });
    return NextResponse.json({ success: true, data: survey }, { status: 201 });
  } catch (error) {
    console.error('Survey creation failed:', error);
    return NextResponse.json({ success: false, error: 'تعذر حفظ المسح' }, { status: 500 });
  }
}
