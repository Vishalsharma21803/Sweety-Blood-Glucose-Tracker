import { getErrorMessage } from '../../api/client';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { useToast } from '../../components/ui/toast';
import type { Doctor } from '../../types';
import { useLinkDoctor } from './queries';

interface ShareDialogProps {
  doctor: Doctor;
  /** The doctor who loses access, if there is one already. */
  currentDoctor?: Doctor;
  onClose: () => void;
  onShared: () => void;
}

/** Health data is about to be shared, so this always asks first. */
export function ShareDialog({ doctor, currentDoctor, onClose, onShared }: ShareDialogProps) {
  const linkDoctor = useLinkDoctor();
  const showToast = useToast();

  return (
    <Dialog title={`Share with ${doctor.name}?`} onClose={onClose}>
      <div className="space-y-4">
        <p>
          They will see your name, your email, all your readings and your target range. They cannot
          change anything, and you can stop sharing at any time.
        </p>
        {currentDoctor && <p>{currentDoctor.name} will no longer see your readings.</p>}
        {doctor.isDemo ? (
          <p className="rounded-md bg-dawn p-3 font-medium text-on-light">
            This is a demo account, not a real doctor. Any visitor may be able to open demo
            accounts, so do not share real readings here.
          </p>
        ) : (
          <p className="text-muted">
            Sweety has not checked that this person is a doctor. Only share with someone you know.
          </p>
        )}
        {linkDoctor.isError && <Alert>{getErrorMessage(linkDoctor.error)}</Alert>}
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Not now
          </Button>
          <Button
            disabled={linkDoctor.isPending}
            onClick={() =>
              linkDoctor.mutate(doctor.id, {
                onSuccess: () => {
                  showToast(`You now share your reports with ${doctor.name}.`);
                  onShared();
                },
              })
            }
          >
            {linkDoctor.isPending ? 'Sharing…' : 'Share my reports'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
