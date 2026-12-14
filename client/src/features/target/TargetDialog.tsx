import { useState, type FormEvent } from 'react';
import { ApiError, getErrorMessage } from '../../api/client';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Field } from '../../components/ui/Field';
import { useToast } from '../../components/ui/toast';
import { MESSAGES } from '../../constants/messages';
import { UNIT } from '../../constants/readings';
import type { Target } from '../../types';
import { getValueError } from '../../utils/validateReading';
import { useRemoveTarget, useSaveTarget } from './queries';

type TargetErrors = { low?: string; high?: string };

interface TargetDialogProps {
  target: Target | null;
  onClose: () => void;
}

export function TargetDialog({ target, onClose }: TargetDialogProps) {
  const saveTarget = useSaveTarget();
  const removeTarget = useRemoveTarget();
  const showToast = useToast();
  const [low, setLow] = useState(target ? String(target.low) : '');
  const [high, setHigh] = useState(target ? String(target.high) : '');
  const [errors, setErrors] = useState<TargetErrors>({});
  const failure = saveTarget.error ?? removeTarget.error;
  const fields: TargetErrors = failure instanceof ApiError ? failure.fields : {};
  const isBusy = saveTarget.isPending || removeTarget.isPending;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found: TargetErrors = { low: getValueError(low), high: getValueError(high) };
    if (!found.low && !found.high && Number(low) >= Number(high)) found.high = MESSAGES.targetOrder;
    setErrors(found);
    if (found.low || found.high) return;

    saveTarget.mutate(
      { low: Number(low), high: Number(high) },
      {
        onSuccess: () => {
          showToast('Your target range is on the chart.');
          onClose();
        },
      },
    );
  }

  function handleRemove() {
    removeTarget.mutate(undefined, {
      onSuccess: () => {
        showToast('Target range removed.');
        onClose();
      },
    });
  }

  return (
    <Dialog title="Your target range" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-muted">
          Enter the range you agreed with your doctor. Sweety draws it on your chart and does not
          judge your readings.
        </p>
        {failure && !fields.low && !fields.high && <Alert>{getErrorMessage(failure)}</Alert>}
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="From"
            inputMode="numeric"
            autoComplete="off"
            suffix={UNIT}
            className="pr-16"
            value={low}
            onChange={(event) => setLow(event.target.value)}
            error={errors.low ?? fields.low}
          />
          <Field
            label="To"
            inputMode="numeric"
            autoComplete="off"
            suffix={UNIT}
            className="pr-16"
            value={high}
            onChange={(event) => setHigh(event.target.value)}
            error={errors.high ?? fields.high}
          />
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          {target && (
            <Button variant="secondary" disabled={isBusy} onClick={handleRemove}>
              Remove
            </Button>
          )}
          <Button type="submit" disabled={isBusy}>
            {saveTarget.isPending ? 'Saving…' : 'Save range'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
