// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

// Prevents multiple instances of Prisma Client in development
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query', 'error', 'warn'], // Log database activity to terminal
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;