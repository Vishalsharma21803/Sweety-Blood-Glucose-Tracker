import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router';
import { ApiError, getErrorMessage } from '../api/client';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { ROUTES } from '../constants/routes';
import { AuthLayout } from '../features/auth/AuthLayout';
import { useRegister } from '../features/auth/session';
import { usePageTitle } from '../hooks/usePageTitle';

export function SignupPage() {
  usePageTitle('Create account');
  const register = useRegister();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const fields = register.error instanceof ApiError ? register.error.fields : {};
  const hasFieldErrors = Object.keys(fields).length > 0;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    register.mutate(form);
  }

  return (
    <AuthLayout title="Create your account">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {register.isError && !hasFieldErrors && <Alert>{getErrorMessage(register.error)}</Alert>}
        <Field
          label="Name"
          name="name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={fields.name}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={fields.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={form.password}
          onChange={handleChange}
          error={fields.password}
        />
        <Button type="submit" disabled={register.isPending} className="w-full">
          {register.isPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-5 text-muted">
        Already have an account?{' '}
        <Link to={ROUTES.login} className="font-medium text-primary underline underline-offset-4">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
