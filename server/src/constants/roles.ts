export const ROLES = ['patient', 'doctor'] as const;

export type Role = (typeof ROLES)[number];
