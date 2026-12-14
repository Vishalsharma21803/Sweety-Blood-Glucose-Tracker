import * as m from 'motion/react-m';
import { getErrorMessage } from '../../api/client';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/toast';
import { DURATION, EASE_ARRIVE } from '../../constants/motion';
import type { Doctor } from '../../types';
import { RolePortrait } from '../scene/People';
import { DoctorDetails } from './DoctorLabels';
import { useUnlinkDoctor } from './queries';

/** The doctor who can see the reports now. */
export function ConnectedDoctor({ doctor }: { doctor: Doctor }) {
  const unlinkDoctor = useUnlinkDoctor();
  const showToast = useToast();

  return (
    <section className="overflow-hidden rounded-xl border border-line">
      <div aria-hidden className="flex items-center justify-center bg-day px-6 py-8">
        <RolePortrait role="patient" className="size-24 shrink-0 ring-4 ring-white sm:size-28" />
        {/* Joins the two people when sharing starts. */}
        <m.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: DURATION.scene, ease: EASE_ARRIVE }}
          className="h-1.5 w-full max-w-40 origin-left bg-on-light"
        />
        <RolePortrait role="doctor" className="size-24 shrink-0 ring-4 ring-white sm:size-28" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-5 p-5 sm:p-6">
        <div className="min-w-0">
          <h2 className="text-xl wrap-anywhere">You share with {doctor.name}</h2>
          <DoctorDetails doctor={doctor} />
        </div>
        <Button
          variant="secondary"
          disabled={unlinkDoctor.isPending}
          onClick={() =>
            unlinkDoctor.mutate(undefined, {
              onSuccess: () => showToast(`${doctor.name} can no longer see your readings.`),
            })
          }
        >
          {unlinkDoctor.isPending ? 'Stopping…' : 'Stop sharing'}
        </Button>
        {unlinkDoctor.isError && (
          <div className="w-full">
            <Alert>{getErrorMessage(unlinkDoctor.error)}</Alert>
          </div>
        )}
      </div>
    </section>
  );
}
