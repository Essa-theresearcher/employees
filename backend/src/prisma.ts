import { PrismaClient } from '@prisma/client';

// Prisma reads DATABASE_URL from the environment when the client is constructed.
const databaseUrl = process.env.DATABASE_URL;
if (databaseUrl && !databaseUrl.includes('connect_timeout')) {
  const separator = databaseUrl.includes('?') ? '&' : '?';
  process.env.DATABASE_URL = `${databaseUrl}${separator}connect_timeout=10`;
}

export const prisma = new PrismaClient();
