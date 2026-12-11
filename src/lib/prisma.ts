import { PrismaClient } from '@prisma/client';

const databaseUrl = process.env.DATABASE_URL ?? process.env.SUPABASE_DB_URL ?? '';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

function createClient(): PrismaClient {
  const options: ConstructorParameters<typeof PrismaClient>[0] = {
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  };
  if (databaseUrl) {
    options.datasources = { db: { url: databaseUrl } };
  }
  return new PrismaClient(options);
}

export const prisma = globalForPrisma.prisma || createClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
