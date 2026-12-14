import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ApiError, getErrorMessage } from '../api/client';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { PasswordField } from '../components/ui/PasswordField';
import { ROUTES } from '../constants/routes';
import { AuthLayout } from '../features/auth/AuthLayout';
import { RolePicker } from '../features/auth/RolePicker';
import { useRegister } from '../features/auth/session';
import { SharingScene } from '../features/scene/People';
import { usePageTitle } from '../hooks/usePageTitle';
import type { Role } from '../types';

const PICTURE: Record<Role, { pitch: string; colors: string }> = {
  patient: {
    pitch: 'Four readings a day. One clear picture.',
    colors: 'bg-dawn text-on-light',
  },
  doctor: {
    pitch: 'See how your patients are doing between visits.',
    colors: 'bg-noon-deep text-on-dark',
  },
};

export function SignupPage() {
  usePageTitle('Create account');
  const register = useRegister();
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState<Role>(
    searchParams.get('role') === 'doctor' ? 'doctor' : 'patient',
  );
  const [form, setForm] = useState({
    name: '',
    specialty: '',
    clinic: '',
    email: '',
    password: '',
  });
  const fields = register.error instanceof ApiError ? register.error.fields : {};
  const hasFieldErrors = Object.keys(fields).length > 0;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const { specialty, clinic, ...account } = form;
    register.mutate(
      role === 'doctor' ? { ...account, role, specialty, clinic } : { ...account, role },
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      pitch={PICTURE[role].pitch}
      pictureClass={PICTURE[role].colors}
      picture={<SharingScene focus={role} className="h-48 w-full lg:h-auto lg:max-h-[68vh]" />}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {register.isError && !hasFieldErrors && <Alert>{getErrorMessage(register.error)}</Alert>}
        <RolePicker value={role} onChange={setRole} />
        <Field
          label="Name"
          name="name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={fields.name}
        />
        {role === 'doctor' && (
          <div className="animate-[fade-in_220ms_ease-out]">
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
              <Field
                label="Specialty"
                name="specialty"
                autoComplete="off"
                value={form.specialty}
                onChange={handleChange}
                error={fields.specialty}
              />
              <Field
                label="Clinic"
                name="clinic"
                autoComplete="organization"
                value={form.clinic}
                onChange={handleChange}
                error={fields.clinic}
              />
            </div>
            <p className="mt-2 text-sm text-muted">
              Patients will see “Not verified” beside your name, because Sweety does not check
              medical licences.
            </p>
          </div>
        )}
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={fields.email}
        />
        <PasswordField
          autoComplete="new-password"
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
