import { Dialog } from '../../components/ui/Dialog';
import { useToast } from '../../components/ui/toast';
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
  const showToast = useToast();
  const updateReading = useUpdateReading(reading.id);

  return (
    <Dialog title="Edit reading" onClose={onClose}>
      <ReadingForm
        today={today}
        reading={reading}
        submitLabel="Save changes"
        onSubmit={async (input) => {
          await updateReading.mutateAsync(input);
          showToast('Your changes are saved.');
          onClose();
        }}
      />
    </Dialog>
  );
}
