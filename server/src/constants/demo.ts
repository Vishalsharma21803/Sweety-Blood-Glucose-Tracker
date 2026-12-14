/** Public logins shown in the README and on the login page. They hold sample data only. */
export const DEMO_PASSWORD = 'demo-sweety-123';

export const DEMO_PATIENT = { name: 'Demo Patient', email: 'patient@demo.sweety.app' };
export const DEMO_DOCTOR = {
  name: 'Dr. Demo',
  email: 'doctor@demo.sweety.app',
  specialty: 'Diabetes care',
  clinic: 'Sweety Demo Clinic',
};

/** Fill the doctor list. Nobody can log in to these accounts. */
export const SAMPLE_DOCTORS = [
  {
    name: 'Dr. Meera Nair',
    email: 'meera@demo.sweety.app',
    specialty: 'Endocrinology',
    clinic: 'Lakeside Clinic',
  },
  {
    name: 'Dr. Arjun Shah',
    email: 'arjun@demo.sweety.app',
    specialty: 'General medicine',
    clinic: 'Green Street Practice',
  },
  {
    name: 'Dr. Leela Thomas',
    email: 'leela@demo.sweety.app',
    specialty: 'Internal medicine',
    clinic: 'Hilltop Health Centre',
  },
];

/**
 * Fill the demo doctor's patient list. Nobody can log in to these accounts.
 * `quietDays` is how long ago the last reading was.
 */
export const SAMPLE_PATIENTS = [
  { name: 'Anita Sample', email: 'anita@demo.sweety.app', quietDays: 0 },
  { name: 'Farhan Sample', email: 'farhan@demo.sweety.app', quietDays: 1 },
  { name: 'Grace Sample', email: 'grace@demo.sweety.app', quietDays: 0 },
  { name: 'Vikram Sample', email: 'vikram@demo.sweety.app', quietDays: 4 },
];

export const DEMO_DAYS = 60;
