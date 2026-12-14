import { Check, Circle, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Field } from './Field';

const MIN_LENGTH = 8;

interface PasswordFieldProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  autoComplete: 'current-password' | 'new-password';
}

/** A password that can be shown. New passwords also say when they are long enough. */
export function PasswordField({ value, onChange, error, autoComplete }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;
  const isLongEnough = value.length >= MIN_LENGTH;
  const RuleIcon = isLongEnough ? Check : Circle;

  return (
    <Field
      label="Password"
      name="password"
      type={isVisible ? 'text' : 'password'}
      autoComplete={autoComplete}
      value={value}
      onChange={onChange}
      error={error}
      className="pr-13"
      hint={
        autoComplete === 'new-password' && (
          <span
            className={`inline-flex items-center gap-1.5 ${isLongEnough ? 'font-medium text-primary' : ''}`}
          >
            <RuleIcon aria-hidden className="size-4" strokeWidth={2.5} />
            At least {MIN_LENGTH} characters
          </span>
        )
      }
      action={
        <button
          type="button"
          aria-label="Show password"
          aria-pressed={isVisible}
          onClick={() => setIsVisible(!isVisible)}
          className="grid size-11 place-items-center rounded-md text-muted hover:text-ink"
        >
          <Icon aria-hidden className="size-5" />
        </button>
      }
    />
  );
}
