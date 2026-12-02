import pg from 'pg';
import {
  CURRENT_EVENT_AMOUNT_KES,
  CURRENT_EVENT_NAME,
  CURRENT_EVENT_SCHEDULE_NOTE,
  CURRENT_MPESA_NUMBER
} from './eventDetails.js';

const NEW_CONTRIBUTION_VALUES = [
  'DEVELOPER',
  'STUDENT',
  'ENTREPRENEUR',
  'TECH_SALES',
  'MARKETING',
  'CURIOUS'
] as const;

function pgConnectionString(url: string): string {
  return url
    .replace(/([?&])sslaccept=[^&]*/gi, '$1')
    .replace(/([?&])sslmode=[^&]*/gi, '$1')
    .replace(/([?&])connect_timeout=[^&]*/gi, '$1')
    .replace(/\?&/g, '?')
    .replace(/&&+/g, '&')
    .replace(/[?&]$/g, '');
}

/** Add Edition 2 contribution values and publish the current event details once Postgres answers. */
export async function ensureEditionSetup(databaseUrl: string): Promise<void> {
  const client = new pg.Client({
    connectionString: pgConnectionString(databaseUrl),
    ssl: { rejectUnauthorized: false }
  });
  await client.connect();
  try {
    for (const value of NEW_CONTRIBUTION_VALUES) {
      await client.query(`ALTER TYPE "ContributionFocus" ADD VALUE IF NOT EXISTS '${value}'`);
    }
    await client.query(
      `UPDATE "EventSettings"
       SET "eventName" = $1,
           "amountKes" = $2,
           "scheduleNote" = $3,
           "mpesaTillOrPaybill" = $4,
           "mpesaChannelLabel" = 'Send Money',
           "checkInClosed" = false,
           "teamsPublished" = false,
           "updatedAt" = NOW()
       WHERE "singletonKey" = 1`,
      [CURRENT_EVENT_NAME, CURRENT_EVENT_AMOUNT_KES, CURRENT_EVENT_SCHEDULE_NOTE, CURRENT_MPESA_NUMBER]
    );
  } finally {
    await client.end();
  }
}
