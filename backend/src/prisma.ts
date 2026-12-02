import { prepareDatabaseUrl } from './lib/eventDetails.js';
import { PrismaClient } from '@prisma/client';

const databaseUrl = prepareDatabaseUrl(process.env.DATABASE_URL);
if (databaseUrl) process.env.DATABASE_URL = databaseUrl;

export const prisma = new PrismaClient();
