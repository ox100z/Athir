import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { errorResponse } = await requirePermission(req, 'assets:read');
  if (errorResponse) return errorResponse;

  const sites = await prisma.heritageSite.findMany({
    select: {
      id: true,
      code: true,
      nameAr: true,
      region: true,
      _count: { select: { assets: true, sensors: true } },
    },
    orderBy: { code: 'asc' },
  });

  return NextResponse.json({ success: true, data: sites });
}
