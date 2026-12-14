import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { ApiError } from '../api/client';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { PasswordField } from '../components/ui/PasswordField';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../constants/demo';
import { ROUTES } from '../constants/routes';
import { AuthLayout } from '../features/auth/AuthLayout';
import { getLoginError, type LoginPageState } from '../features/auth/loginError';
import { useLogin } from '../features/auth/session';
import { Sky } from '../features/scene/Sky';
import { StillLife } from '../features/scene/StillLife';
import { usePageTitle } from '../hooks/usePageTitle';

export function LoginPage() {
  usePageTitle('Log in');
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const fields = login.error instanceof ApiError ? login.error.fields : {};
  const { demoError } = (useLocation().state ?? {}) as LoginPageState;
  let error = login.isIdle ? demoError : undefined;
  if (login.isError && Object.keys(fields).length === 0) {
    error = getLoginError(login.error, login.variables);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    login.mutate({ email, password });
  }

  return (
    <AuthLayout
      title="Log in to Sweety"
      pitch="Good to see you. How did today start?"
      pictureClass="bg-dawn text-on-light"
      picture={
        <div className="relative h-44 lg:h-[52vh]">
          <Sky slot="morning" />
          <span className="absolute top-2 right-[12%] size-24 rounded-full bg-[#ffb224] lg:size-44" />
          <StillLife
            slot="morning"
            meterValue={98}
            className="scene-active absolute bottom-0 left-1/2 w-56 -translate-x-1/2 lg:w-[62%]"
          />
        </div>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fields.email}
        />
        <PasswordField
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fields.password}
        />
        <Button type="submit" disabled={login.isPending} className="w-full">
          {login.isPending ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      <p className="mt-5 text-muted">
        New here?{' '}
        <Link to={ROUTES.signup} className="font-medium text-primary underline underline-offset-4">
          Create an account
        </Link>
      </p>

      <div className="mt-6 border-t border-line pt-6">
        <p className="mb-3 text-muted">Just looking? Use an account with sample readings.</p>
        <div className="flex flex-wrap gap-3">
          {DEMO_ACCOUNTS.map((account) => (
            <Button
              key={account.email}
              variant="secondary"
              className="grow"
              disabled={login.isPending}
              onClick={() => login.mutate({ email: account.email, password: DEMO_PASSWORD })}
            >
              {account.label}
            </Button>
          ))}
        </div>
      </div>
    </AuthLayout>
  );
}
