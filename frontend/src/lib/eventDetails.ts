export const CURRENT_EVENT_NAME = 'Coffee & Code Edition 2';
export const CURRENT_EVENT_AMOUNT_KES = 2000;
export const CURRENT_EVENT_SCHEDULE_NOTE = '4th July';

const PREVIOUS_EVENT_AMOUNTS_KES = new Set([1000, 2500]);
const PREVIOUS_EVENT_NAMES = new Set(['Coffee & Code', 'Coffee and Code', 'Coffee & Code Edition 1']);
const OLD_EVENT_SCHEDULE_NOTE = 'Please arrive from 4:30 PM onward.';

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
  return !note || note === OLD_EVENT_SCHEDULE_NOTE ? CURRENT_EVENT_SCHEDULE_NOTE : note;
}
