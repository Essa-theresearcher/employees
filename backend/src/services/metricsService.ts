import { prisma } from '../prisma.js';
import { normalizeEventAmountKes, normalizeEventName } from '../lib/eventDetails.js';

export async function getDashboardMetrics() {
  const event = await prisma.eventSettings.findUnique({ where: { singletonKey: 1 } });
  const amount = normalizeEventAmountKes(event?.amountKes);

  const [totalRegistered, pending, verified, rejected] = await Promise.all([
    prisma.registration.count(),
    prisma.registration.count({ where: { status: 'PENDING' } }),
    prisma.registration.count({ where: { status: 'VERIFIED' } }),
    prisma.registration.count({ where: { status: 'REJECTED' } })
  ]);

  const activePipeline = totalRegistered - rejected;
  const expectedRevenue = amount * activePipeline;
  const verifiedRevenue = amount * verified;

  return {
    totalRegistered,
    pendingPayments: pending,
    verifiedAttendees: verified,
    rejectedRegistrations: rejected,
    totalExpectedRevenue: expectedRevenue,
    totalVerifiedRevenue: verifiedRevenue,
    ticketAmountKes: amount,
    eventName: normalizeEventName(event?.eventName)
  };
}
