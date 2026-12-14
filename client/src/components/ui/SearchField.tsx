import { Search } from 'lucide-react';
import { useId } from 'react';

interface SearchFieldProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ label, placeholder, value, onChange }: SearchFieldProps) {
  const id = useId();
  return (
    <div className="w-full max-w-md">
      <label htmlFor={id} className="mb-1.5 block font-heading font-medium">
        {label}
      </label>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-3 left-3 size-5 text-muted"
        />
        <input
          id={id}
          type="search"
          autoComplete="off"
          maxLength={100}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full rounded-md border border-control bg-canvas pr-3 pl-10 text-ink placeholder:text-muted"
        />
      </div>
    </div>
  );
}
