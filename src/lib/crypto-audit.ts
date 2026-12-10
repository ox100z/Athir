import crypto from 'crypto';
import { prisma } from './prisma';

export function sha256(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

interface AuditEntryInput {
  action: string;
  entityType: string;
  entityId: string;
  actorId: string;
  payload: Record<string, unknown>;
}

export async function recordImmutableAudit(input: AuditEntryInput) {
  const lastRecord = await prisma.auditLedger.findFirst({
    orderBy: { sequence: 'desc' },
  });

  const previousHash = lastRecord ? lastRecord.currentHash : '0'.repeat(64);
  const payloadHash = sha256(JSON.stringify(input.payload));
  const nextSequence = (lastRecord?.sequence ?? 0) + 1;

  const rawBlock = `${nextSequence}|${input.action}|${input.entityType}|${input.entityId}|${input.actorId}|${payloadHash}|${previousHash}`;
  const currentHash = sha256(rawBlock);

  return prisma.auditLedger.create({
    data: {
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      actorId: input.actorId,
      payloadHash,
      previousHash,
      currentHash,
    },
  });
}
