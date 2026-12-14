import { MAX_GLUCOSE, MIN_GLUCOSE, UNIT } from './readings';

/** Same wording as the server, so a rule reads the same wherever it fails. */
export const MESSAGES = {
  valueRequired: 'Please enter a glucose value.',
  valueWhole: 'Value must be a whole number.',
  valueRange: `Value must be between ${MIN_GLUCOSE} and ${MAX_GLUCOSE} ${UNIT}.`,
  dateInvalid: 'Please enter a valid date.',
  dateFuture: 'Date cannot be in the future.',
  targetOrder: 'The upper number must be higher than the lower one.',
  demoMissing:
    'The demo accounts are not set up on this server yet. You can create your own account instead.',
  offline: 'Could not reach the server. Check your connection and try again.',
  unexpected: 'Something went wrong. Please try again.',
} as const;
