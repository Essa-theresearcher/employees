import { Prisma } from '@prisma/client';
import { app } from './app.js';
import { env } from './config/env.js';
import { ensureEditionSetup } from './lib/ensureEdition.js';
import { prisma } from './prisma.js';

function prismaConnectHint(e: unknown): string {
  const code =
    e instanceof Prisma.PrismaClientInitializationError ? (e as { errorCode?: string }).errorCode : undefined;
  const msg = e instanceof Error ? e.message : '';
  if (code === 'P1000' || msg.includes('P1000')) {
    return (
      'Database rejected the username/password (P1000). In Supabase → Settings → Database, reset the database password if needed, copy a fresh URI, and set Render DATABASE_URL again. ' +
        'If you use the session pooler, the user must be postgres.<project-ref> exactly as in the Supabase “Connect” dialog. URL-encode special characters in the password.'
    );
  }
  return 'Check DATABASE_URL: host reachable, ?sslmode=require for Supabase, correct user/password.';
}

async function main() {
  // Accept HTTP before the database answers. A slow or dead Postgres must not block the port.
  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`API listening on port ${env.port}`);
    if (env.nodeEnv === 'production' && /localhost|127\.0\.0\.1/i.test(env.publicAppUrl)) {
      // eslint-disable-next-line no-console
      console.warn(
        '[coffee-and-code] PUBLIC_APP_URL looks like localhost — badge QR codes will not open on phones. ' +
          'Set PUBLIC_APP_URL to your live site (and PUBLIC_APP_BASE_PATH if the SPA uses a path prefix).'
      );
    }
  });

  try {
    await prisma.$connect();
    // eslint-disable-next-line no-console
    console.log('Prisma: database connection OK');
    await ensureEditionSetup(process.env.DATABASE_URL ?? env.databaseUrl);
    // eslint-disable-next-line no-console
    console.log('Edition 2 event details and contribution options are in place.');
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(`Prisma: failed to connect — ${prismaConnectHint(e)}`, e);
  }
}

void main();
