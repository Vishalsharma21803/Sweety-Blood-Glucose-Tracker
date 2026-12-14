import { getErrorMessage } from '../../api/client';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { SLOT_LABELS, UNIT } from '../../constants/readings';
import type { Reading } from '../../types';
import { formatDate } from '../../utils/dates';
import { useDeleteReading } from './queries';

interface DeleteReadingDialogProps {
  reading: Reading;
  onClose: () => void;
}

export function DeleteReadingDialog({ reading, onClose }: DeleteReadingDialogProps) {
  const deleteReading = useDeleteReading();

  return (
    <Dialog title="Delete this reading?" onClose={onClose}>
      <div className="space-y-5">
        <p>
          {SLOT_LABELS[reading.slot]} on {formatDate(reading.date)}:{' '}
          <strong>
            {reading.value} {UNIT}
          </strong>
          . This cannot be undone.
        </p>
        {deleteReading.isError && <Alert>{getErrorMessage(deleteReading.error)}</Alert>}
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Keep reading
          </Button>
          <Button
            variant="danger"
            disabled={deleteReading.isPending}
            onClick={() => deleteReading.mutate(reading.id, { onSuccess: onClose })}
          >
            {deleteReading.isPending ? 'Deleting…' : 'Delete reading'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
