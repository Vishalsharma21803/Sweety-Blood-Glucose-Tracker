import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  /** While the next results are loading. */
  disabled?: boolean;
  /** Lists sorted by date go from newer to older. */
  labels?: { previous: string; next: string };
}

const BY_DATE = { previous: 'Newer', next: 'Older' };

export function Pagination({
  page,
  totalPages,
  onChange,
  disabled = false,
  labels = BY_DATE,
}: PaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-3">
      <Button
        variant="secondary"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft aria-hidden className="size-5" />
        {labels.previous}
      </Button>
      <span aria-live="polite" className="text-muted tabular-nums">
        Page {page} of {totalPages}
      </span>
      <Button
        variant="secondary"
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        {labels.next}
        <ChevronRight aria-hidden className="size-5" />
      </Button>
    </nav>
  );
}
