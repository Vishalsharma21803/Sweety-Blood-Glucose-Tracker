/** Holds the space of content that is still loading. */
export function Skeleton({ className }: { className: string }) {
  return (
    <div role="status" className={`animate-pulse rounded-md bg-surface ${className}`}>
      <span className="sr-only">Loading</span>
    </div>
  );
}
