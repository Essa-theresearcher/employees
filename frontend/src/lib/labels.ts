export const CONTRIBUTION_LABELS: Record<string, string> = {
  FRONTEND_DEVELOPMENT: 'Frontend Development',
  BACKEND_DEVELOPMENT: 'Backend Development',
  UI_UX_DESIGN: 'UI/UX Design',
  DATA_RESEARCH: 'Data & Research',
  PRESENTATION_PITCHING: 'Presentation & Pitching',
  BUSINESS_STRATEGY: 'Business Strategy',
  CONTENT_SOCIAL_MEDIA: 'Content & Social Media',
  PROJECT_MANAGEMENT: 'Project Management',
  BEGINNER_LEARNING: 'Beginner / Learning',
  OPEN_TO_ANY_ROLE: 'Open to Any Role',
  DEVELOPER: 'Developer',
  STUDENT: 'Student',
  ENTREPRENEUR: 'Entrepreneur',
  TECH_SALES: 'Tech Sales',
  MARKETING: 'Marketing',
  CURIOUS: 'Curious'
} as const;

/** Display order on the registration form */
export const CONTRIBUTION_OPTIONS = [
  { value: 'DEVELOPER' as const, label: CONTRIBUTION_LABELS.DEVELOPER },
  { value: 'STUDENT' as const, label: CONTRIBUTION_LABELS.STUDENT },
  { value: 'ENTREPRENEUR' as const, label: CONTRIBUTION_LABELS.ENTREPRENEUR },
  { value: 'TECH_SALES' as const, label: CONTRIBUTION_LABELS.TECH_SALES },
  { value: 'MARKETING' as const, label: CONTRIBUTION_LABELS.MARKETING },
  { value: 'CURIOUS' as const, label: CONTRIBUTION_LABELS.CURIOUS }
];

export const SKILL_LABELS: Record<string, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced'
};

export const PAYMENT_LABELS: Record<string, string> = {
  MPESA: 'M-Pesa',
  CASH: 'Cash',
  BANK: 'Bank'
};

export const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected'
};
