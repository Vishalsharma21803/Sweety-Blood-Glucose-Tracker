import { getErrorMessage } from '../api/client';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { LoadError } from '../components/ui/LoadError';
import { Skeleton } from '../components/ui/Skeleton';
import { LinkDoctorForm } from '../features/doctor/LinkDoctorForm';
import { useMyDoctor, useUnlinkDoctor } from '../features/doctor/queries';
import { usePageTitle } from '../hooks/usePageTitle';

export function MyDoctorPage() {
  usePageTitle('My doctor');
  const myDoctor = useMyDoctor();
  const unlinkDoctor = useUnlinkDoctor();
  const doctor = myDoctor.data?.doctor;

  return (
    <div className="max-w-prose">
      <h1 className="text-3xl">My doctor</h1>
      <p className="mt-2 mb-8 text-muted">
        Share your reports with one doctor. They can see your readings and reports but cannot change
        them. You can stop sharing at any time.
      </p>

      {myDoctor.isPending && <Skeleton className="h-32" />}
      {myDoctor.isError && (
        <LoadError error={myDoctor.error} onRetry={() => void myDoctor.refetch()} />
      )}
      {myDoctor.data && !doctor && <LinkDoctorForm />}
      {doctor && (
        <section className="border-y border-line py-5">
          <h2 className="text-lg">Sharing with {doctor.name}</h2>
          <p className="mb-5 wrap-anywhere text-muted">{doctor.email}</p>
          {unlinkDoctor.isError && (
            <div className="mb-4">
              <Alert>{getErrorMessage(unlinkDoctor.error)}</Alert>
            </div>
          )}
          <Button
            variant="secondary"
            disabled={unlinkDoctor.isPending}
            onClick={() => unlinkDoctor.mutate()}
          >
            {unlinkDoctor.isPending ? 'Stopping…' : 'Stop sharing'}
          </Button>
        </section>
      )}
    </div>
  );
}
