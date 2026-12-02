export type EditionStatus = 'Closed' | 'Open';

export type Edition = {
  name: string;
  date: string;
  status: EditionStatus;
  detail: string;
};

/** Coffee & Code 1 is finished. Edition 2 is the registration that is open now. */
export const EDITIONS: Edition[] = [
  {
    name: 'Coffee & Code 1',
    date: '4 July 2026',
    status: 'Closed',
    detail: 'Registration and door check-in are closed.'
  },
  {
    name: 'Coffee & Code Edition 2',
    date: '5 December 2026',
    status: 'Open',
    detail: 'Registration is open. Ksh 2,000 · M-Pesa +254 723 995078.'
  }
];
