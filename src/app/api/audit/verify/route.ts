import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sha256 } from '@/lib/crypto-audit';
import { requirePermission } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { errorResponse } = await requirePermission(req, 'audit:verify');
  if (errorResponse) return errorResponse;

  const records = await prisma.auditLedger.findMany({ orderBy: { sequence: 'asc' } });

  let expectedPreviousHash = '0'.repeat(64);
  for (const record of records) {
    if (record.previousHash !== expectedPreviousHash) {
      return NextResponse.json(
        { valid: false, tamperedAtSequence: record.sequence, reason: 'انقطاع في تسلسل التجزئة' },
        { status: 409 }
      );
    }

    const rawBlock = `${record.sequence}|${record.action}|${record.entityType}|${record.entityId}|${record.actorId}|${record.payloadHash}|${record.previousHash}`;
    if (sha256(rawBlock) !== record.currentHash) {
      return NextResponse.json(
        { valid: false, tamperedAtSequence: record.sequence, reason: 'تم تعديل محتوى السجل' },
        { status: 409 }
      );
    }

    expectedPreviousHash = record.currentHash;
  }

  return NextResponse.json({
    valid: true,
    totalVerifiedRecords: records.length,
    latestHash: expectedPreviousHash,
  });
}
