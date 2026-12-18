import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

export function hasDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getPrisma() {
  if (!hasDatabaseConfigured()) {
    return null;
  }

  if (!globalForPrisma.__amnPrisma) {
    globalForPrisma.__amnPrisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
  }

  return globalForPrisma.__amnPrisma;
}
