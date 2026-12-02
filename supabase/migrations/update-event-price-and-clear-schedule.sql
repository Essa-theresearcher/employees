-- Coffee & Code: update current event public defaults.
-- Run against the same Supabase database used by the API.

UPDATE "EventSettings"
SET
  "eventName" = 'Coffee & Code Edition 2',
  "amountKes" = 2000,
  "scheduleNote" = '5 December 2026',
  "mpesaTillOrPaybill" = '+254 723 995078',
  "mpesaChannelLabel" = 'Send Money',
  "updatedAt" = NOW()
WHERE "singletonKey" = 1;
