import { Droplet } from 'lucide-react';

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-heading text-xl font-bold">
      <span className="grid size-8 place-items-center rounded-md bg-primary text-on-primary">
        <Droplet aria-hidden className="size-5" strokeWidth={2.5} />
      </span>
      Sweety
    </span>
  );
}
