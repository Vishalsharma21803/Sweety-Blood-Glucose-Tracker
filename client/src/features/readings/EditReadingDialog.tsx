import { Dialog } from '../../components/ui/Dialog';
import type { Reading } from '../../types';
import { useToday } from '../auth/session';
import { useUpdateReading } from './queries';
import { ReadingForm } from './ReadingForm';

interface EditReadingDialogProps {
  reading: Reading;
  onClose: () => void;
}

export function EditReadingDialog({ reading, onClose }: EditReadingDialogProps) {
  const today = useToday();
  const updateReading = useUpdateReading(reading.id);

  return (
    <Dialog title="Edit reading" onClose={onClose}>
      <ReadingForm
        today={today}
        reading={reading}
        submitLabel="Save changes"
        onSubmit={async (input) => {
          await updateReading.mutateAsync(input);
          onClose();
        }}
      />
    </Dialog>
  );
}
