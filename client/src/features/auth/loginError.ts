import { ApiError, getErrorMessage } from '../../api/client';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../../constants/demo';
import { MESSAGES } from '../../constants/messages';

/** Passed to the login page when the demo could not be opened from another page. */
export interface LoginPageState {
  demoError?: string;
}

/** A demo login that is refused with the right password means there is no such account. */
export function getLoginError(error: unknown, used: { email: string; password: string }): string {
  const isDemo =
    used.password === DEMO_PASSWORD && DEMO_ACCOUNTS.some(({ email }) => email === used.email);
  if (isDemo && error instanceof ApiError && error.status === 401) return MESSAGES.demoMissing;
  return getErrorMessage(error);
}
