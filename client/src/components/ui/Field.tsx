import { CircleAlert } from 'lucide-react';
import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

const INPUT_CLASS =
  'min-h-11 w-full rounded-md border border-control bg-canvas px-3 text-ink ' +
  'aria-invalid:border-danger aria-invalid:outline-danger';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: ReactNode;
  /** Shown inside the right edge of the input, such as a unit. */
  suffix?: ReactNode;
  /** A button inside the right edge of the input. */
  action?: ReactNode;
}

export function Field({
  label,
  error,
  hint,
  suffix,
  action,
  className = '',
  ...props
}: FieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-heading font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`${INPUT_CLASS} ${className}`}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          {...props}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">
            {suffix}
          </span>
        )}
        {action && <span className="absolute inset-y-0 right-0 flex items-center">{action}</span>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-danger">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}
