import { useState, type FormEvent } from 'react';
import { ApiError, getErrorMessage } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { useLinkDoctor } from './queries';

export function LinkDoctorForm() {
  const linkDoctor = useLinkDoctor();
  const [email, setEmail] = useState('');
  const { error } = linkDoctor;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    linkDoctor.mutate(email);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-md space-y-4">
      <Field
        label="Doctor's email"
        type="email"
        autoComplete="off"
        hint="Your doctor needs a Sweety doctor account."
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={error ? emailError(error) : undefined}
      />
      <Button type="submit" disabled={linkDoctor.isPending}>
        {linkDoctor.isPending ? 'Sharing…' : 'Share my reports'}
      </Button>
    </form>
  );
}

function emailError(error: Error): string {
  return (error instanceof ApiError && error.fields.email) || getErrorMessage(error);
}
