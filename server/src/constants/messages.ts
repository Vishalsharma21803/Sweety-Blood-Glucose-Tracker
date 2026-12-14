import {
  MAX_GLUCOSE,
  MAX_READINGS_PER_DAY,
  MIN_GLUCOSE,
  SLOT_LABELS,
  type Slot,
} from './readings.ts';

export const MESSAGES = {
  valueRequired: 'Please enter a glucose value.',
  valueWhole: 'Value must be a whole number.',
  valueRange: `Value must be between ${MIN_GLUCOSE} and ${MAX_GLUCOSE} mg/dl.`,
  dayFull: `You can add only ${MAX_READINGS_PER_DAY} readings per day.`,
  dateFuture: 'Date cannot be in the future.',
  dateInvalid: 'Please enter a valid date.',
  slotInvalid: 'Please choose a time slot.',
  readingNotFound: 'Reading not found.',
  nameRequired: 'Please enter your name.',
  nameInvalid: 'Name contains a character that is not allowed.',
  nameTooLong: 'Name must be 100 characters or fewer.',
  roleInvalid: 'Please choose patient or doctor.',
  specialtyRequired: 'Please enter your specialty.',
  specialtyInvalid: 'Specialty contains a character that is not allowed.',
  specialtyTooLong: 'Specialty must be 100 characters or fewer.',
  clinicRequired: 'Please enter your clinic.',
  clinicInvalid: 'Clinic contains a character that is not allowed.',
  clinicTooLong: 'Clinic must be 100 characters or fewer.',
  emailInvalid: 'Please enter a valid email address.',
  emailTaken: 'An account with this email already exists.',
  passwordRequired: 'Please enter your password.',
  passwordTooShort: 'Password must be at least 8 characters.',
  passwordTooLong: 'Password is too long.',
  doctorNotFound: 'This doctor is no longer available.',
  searchInvalid: 'Please search for a shorter or simpler text.',
  targetOrder: 'The upper number must be higher than the lower one.',
  patientNotFound: 'Patient not found.',
  loginFailed: 'Invalid email or password.',
  notLoggedIn: 'Please log in to continue.',
  notAllowed: 'You do not have access to this.',
  tooManyAttempts: 'Too many attempts. Please try again in a few minutes.',
  notFound: 'Not found.',
  badRequest: 'The request could not be read.',
  serverError: 'Something went wrong. Please try again.',
} as const;

export function slotTakenMessage(slot: Slot): string {
  const label = SLOT_LABELS[slot];
  const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
  return `You already have ${article} ${label} reading for this date.`;
}

export function wholeNumberMessage(label: string, max: number): string {
  return `${label} must be a whole number between 1 and ${max}.`;
}
