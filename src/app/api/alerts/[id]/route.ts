import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recordImmutableAudit } from '@/lib/crypto-audit';
import { requirePermission } from '@/lib/auth';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { actor, errorResponse } = await requirePermission(req, 'alerts:update');
  if (errorResponse || !actor) return errorResponse!;

  try {
    const { id } = await params;
    const { status, resolutionNote } = await req.json();

    const updatedAlert = await prisma.securityAlert.update({
      where: { id },
      data: {
        status,
        resolvedBy: actor.actorId,
        resolutionNote,
        resolvedAt: status === 'RESOLVED' || status === 'FALSE_POSITIVE' ? new Date() : null,
      },
    });

    await recordImmutableAudit({
      action: 'ALERT_STATUS_UPDATED',
      entityType: 'SecurityAlert',
      entityId: updatedAlert.id,
      actorId: actor.actorId,
      payload: { status, resolutionNote, role: actor.role },
    });

    return NextResponse.json({ success: true, data: updatedAlert });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'خطأ داخلي في الخادم';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
