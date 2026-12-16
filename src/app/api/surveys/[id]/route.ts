import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recordImmutableAudit } from '@/lib/crypto-audit';
import { requirePermission } from '@/lib/auth';

type Params = { params: Promise<{ id: string }> };
const reviewerRoles = ['SECURITY_SUPERVISOR', 'SYSTEM_ADMIN'];
const researcherRoles = ['RESEARCHER'];
const canTransition = (status: string, next: string, role: string) => {
  if (researcherRoles.includes(role)) return (status === 'DRAFT' || status === 'CHANGES_REQUESTED') && next === 'IN_REVIEW';
  return reviewerRoles.includes(role) && status === 'IN_REVIEW' && ['APPROVED', 'CHANGES_REQUESTED', 'REJECTED'].includes(next);
};

export async function PATCH(req: NextRequest, { params }: Params) {
  const { actor, errorResponse } = await requirePermission(req, 'surveys:read');
  if (errorResponse || !actor) return errorResponse;
  const { id } = await params;
  const body = await req.json();
  const next = String(body.status || '');
  const survey = await prisma.fieldSurvey.findUnique({ where: { id } });
  if (!survey) return NextResponse.json({ success: false, error: 'المسح غير موجود' }, { status: 404 });
  if (actor.role === 'RESEARCHER' && survey.submittedBy !== actor.actorId) {
    return NextResponse.json({ success: false, error: 'لا يمكنك تعديل مسح مستخدم آخر' }, { status: 403 });
  }
  if (!canTransition(survey.status, next, actor.role)) {
    return NextResponse.json({ success: false, error: 'انتقال حالة غير مسموح للدور الحالي' }, { status: 403 });
  }
  if ((next === 'CHANGES_REQUESTED' || next === 'REJECTED') && !String(body.reviewNote || '').trim()) {
    return NextResponse.json({ success: false, error: 'الملاحظة إلزامية عند طلب التعديل أو الرفض' }, { status: 400 });
  }
  const updated = await prisma.fieldSurvey.update({
    where: { id },
    data: {
      status: next as never,
      reviewNote: reviewerRoles.includes(actor.role) ? String(body.reviewNote || '').trim() || undefined : undefined,
      reviewedBy: reviewerRoles.includes(actor.role) ? actor.actorId : undefined,
      reviewedAt: reviewerRoles.includes(actor.role) ? new Date() : undefined,
    },
    include: { asset: { select: { id: true, titleAr: true, registryNumber: true } } },
  });
  await recordImmutableAudit({ action: `SURVEY_${next}`, entityType: 'FieldSurvey', entityId: id, actorId: actor.actorId, payload: { from: survey.status, to: next, reviewNote: body.reviewNote || null } });
  return NextResponse.json({ success: true, data: updated });
}
