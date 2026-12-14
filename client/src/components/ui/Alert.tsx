import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

/** A failure that is not about one field. Screen readers announce it at once. */
export function Alert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-danger p-3 text-danger"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
