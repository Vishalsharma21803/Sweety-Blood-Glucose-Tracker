import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { DEMO_PASSWORD, DEMO_PATIENT_EMAIL } from '../../constants/demo';
import { ROUTES, START_PAGE } from '../../constants/routes';
import { useLogin } from './session';

/** Opens the app with the public sample patient. */
export function DemoButton({ className, children }: { className: string; children: ReactNode }) {
  const login = useLogin();
  const navigate = useNavigate();

  return (
    <button
      type="button"
      className={className}
      disabled={login.isPending}
      onClick={() =>
        login.mutate(
          { email: DEMO_PATIENT_EMAIL, password: DEMO_PASSWORD },
          {
            onSuccess: () => void navigate(START_PAGE.patient),
            // The login page has the same button and explains what went wrong.
            onError: () => void navigate(ROUTES.login),
          },
        )
      }
    >
      {login.isPending ? 'Opening…' : children}
    </button>
  );
}
