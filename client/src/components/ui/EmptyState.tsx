import type { ReactNode } from 'react';

interface EmptyStateProps {
  picture: ReactNode;
  title: string;
  children: ReactNode;
}

/** Explains why a place is empty and what fills it. */
export function EmptyState({ picture, title, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-xl border border-line px-5 py-8 text-center sm:flex-row sm:gap-8 sm:px-8 sm:text-left">
      <div className="w-44 shrink-0">{picture}</div>
      <div>
        <p className="font-heading text-xl font-semibold">{title}</p>
        <div className="mt-1 max-w-prose text-muted">{children}</div>
      </div>
    </div>
  );
}
