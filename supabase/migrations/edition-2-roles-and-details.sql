-- Coffee & Code Edition 2: contribution choices, 5 December, M-Pesa number.
-- Safe to re-run. ADD VALUE cannot run inside a transaction on older Postgres;
-- run each statement on its own if your SQL editor wraps the script.

ALTER TYPE "ContributionFocus" ADD VALUE IF NOT EXISTS 'DEVELOPER';
ALTER TYPE "ContributionFocus" ADD VALUE IF NOT EXISTS 'STUDENT';
ALTER TYPE "ContributionFocus" ADD VALUE IF NOT EXISTS 'ENTREPRENEUR';
ALTER TYPE "ContributionFocus" ADD VALUE IF NOT EXISTS 'TECH_SALES';
ALTER TYPE "ContributionFocus" ADD VALUE IF NOT EXISTS 'MARKETING';
ALTER TYPE "ContributionFocus" ADD VALUE IF NOT EXISTS 'CURIOUS';

UPDATE "EventSettings"
SET
  "eventName" = 'Coffee & Code Edition 2',
  "amountKes" = 2000,
  "scheduleNote" = '5 December 2026',
  "checkInClosed" = false,
  "teamsPublished" = false,
  "mpesaTillOrPaybill" = '+254 723 995078',
  "mpesaChannelLabel" = 'Send Money',
  "updatedAt" = NOW()
WHERE "singletonKey" = 1;
