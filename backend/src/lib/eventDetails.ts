export const CURRENT_EVENT_NAME = 'Coffee & Code Edition 2';
export const CURRENT_EVENT_AMOUNT_KES = 2000;
export const CURRENT_EVENT_SCHEDULE_NOTE = '5 December 2026';
export const CURRENT_MPESA_NUMBER = '+254 723 995078';

const PREVIOUS_EVENT_AMOUNTS_KES = new Set([1000, 2500]);
const PREVIOUS_EVENT_NAMES = new Set(['Coffee & Code', 'Coffee and Code', 'Coffee & Code Edition 1']);
const PREVIOUS_SCHEDULE_NOTES = new Set([
  'Please arrive from 4:30 PM onward.',
  '4th July',
  '4 July',
  '4 July 2026',
  '5th December'
]);
const PREVIOUS_MPESA_NUMBERS = new Set([
  '0723995078',
  '723995078',
  '254723995078',
  '+254723995078'
]);

export function normalizeEventAmountKes(value: unknown): number {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return CURRENT_EVENT_AMOUNT_KES;
  return PREVIOUS_EVENT_AMOUNTS_KES.has(amount) ? CURRENT_EVENT_AMOUNT_KES : amount;
}

export function normalizeEventName(value: string | null | undefined): string {
  const name = value?.trim() ?? '';
  return !name || PREVIOUS_EVENT_NAMES.has(name) ? CURRENT_EVENT_NAME : name;
}

export function normalizeEventScheduleNote(value: string | null | undefined): string {
  const note = value?.trim() ?? '';
  return !note || PREVIOUS_SCHEDULE_NOTES.has(note) ? CURRENT_EVENT_SCHEDULE_NOTE : note;
}

export function normalizeMpesaNumber(value: string | null | undefined): string {
  const raw = value?.trim() ?? '';
  const compact = raw.replace(/[\s-]/g, '');
  if (!raw || PREVIOUS_MPESA_NUMBERS.has(compact)) return CURRENT_MPESA_NUMBER;
  return raw;
}

/** Prisma reads DATABASE_URL from the environment. Supabase on Render needs SSL and often rejects the certificate chain. */
export function prepareDatabaseUrl(raw: string | undefined): string | undefined {
  if (!raw) return raw;
  let url = raw.trim();
  if ((url.startsWith('"') && url.endsWith('"')) || (url.startsWith("'") && url.endsWith("'"))) {
    url = url.slice(1, -1).trim();
  }
  const add = (key: string, value: string) => {
    if (new RegExp(`[?&]${key}=`, 'i').test(url)) return;
    url += `${url.includes('?') ? '&' : '?'}${key}=${value}`;
  };
  add('sslmode', 'require');
  add('sslaccept', 'accept_invalid_certs');
  add('connect_timeout', '10');
  if (/:6543(\/|\?|$)/.test(url)) {
    add('pgbouncer', 'true');
    add('connection_limit', '1');
  }
  return url;
}
