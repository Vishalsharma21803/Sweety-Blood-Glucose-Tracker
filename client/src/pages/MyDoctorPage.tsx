import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { LoadError } from '../components/ui/LoadError';
import { Skeleton } from '../components/ui/Skeleton';
import { ConnectedDoctor } from '../features/doctor/ConnectedDoctor';
import { DoctorSearch } from '../features/doctor/DoctorSearch';
import { useMyDoctor } from '../features/doctor/queries';
import { usePageTitle } from '../hooks/usePageTitle';

export function MyDoctorPage() {
  usePageTitle('My doctor');
  const myDoctor = useMyDoctor();
  const [isChanging, setIsChanging] = useState(false);
  const doctor = myDoctor.data?.doctor ?? undefined;

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">My doctor</h1>
      <p className="mt-2 mb-8 max-w-prose text-muted">
        Share your reports with one doctor. They can see your readings and reports but cannot change
        them. You can stop sharing at any time.
      </p>

      {myDoctor.isPending && <Skeleton className="h-96" />}
      {myDoctor.isError && (
        <LoadError error={myDoctor.error} onRetry={() => void myDoctor.refetch()} />
      )}
      {myDoctor.data && (
        <div className="space-y-8">
          {doctor && <ConnectedDoctor key={doctor.id} doctor={doctor} />}
          {doctor && !isChanging && (
            <Button variant="secondary" onClick={() => setIsChanging(true)}>
              Choose another doctor
            </Button>
          )}
          {(!doctor || isChanging) && (
            <DoctorSearch currentDoctor={doctor} onShared={() => setIsChanging(false)} />
          )}
        </div>
      )}
    </>
  );
}
