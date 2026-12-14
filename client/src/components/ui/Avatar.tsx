const COLORS = [
  'bg-dawn text-on-light',
  'bg-day text-on-light',
  'bg-noon-deep text-on-dark',
  'bg-night-hill text-on-dark',
];

/** The first letters of a name, without titles such as "Dr.". */
function initialsOf(name: string): string {
  const words = name.replace(/^dr\.?\s+/i, '').split(/\s+/);
  const letters = words.length > 1 ? [words[0], words.at(-1)] : [words[0]];
  return letters
    .map((word) => [...(word ?? '')][0] ?? '')
    .join('')
    .toUpperCase();
}

/** Stands in for a photo. The id keeps each person's colour the same everywhere. */
export function Avatar({ id, name }: { id: number; name: string }) {
  return (
    <span
      aria-hidden
      className={`grid size-12 shrink-0 place-items-center rounded-full font-heading text-lg font-bold ${COLORS[id % COLORS.length]}`}
    >
      {initialsOf(name)}
    </span>
  );
}
