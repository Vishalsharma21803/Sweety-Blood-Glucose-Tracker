/** Public sample accounts, created by the server's seed script. */
export const DEMO_PASSWORD = 'demo-sweety-123';

export const DEMO_PATIENT_EMAIL = 'patient@demo.sweety.app';

export const DEMO_ACCOUNTS = [
  { label: 'Try demo patient', email: DEMO_PATIENT_EMAIL },
  { label: 'Try demo doctor', email: 'doctor@demo.sweety.app' },
] as const;
