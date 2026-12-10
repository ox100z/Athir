import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { errorResponse } = await requirePermission(req, 'assets:read');
  if (errorResponse) return errorResponse;

  const alerts = await prisma.securityAlert.findMany({
    include: {
      asset: { select: { titleAr: true, registryNumber: true } },
      sensor: { select: { hardwareId: true, type: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ success: true, data: alerts });
}
