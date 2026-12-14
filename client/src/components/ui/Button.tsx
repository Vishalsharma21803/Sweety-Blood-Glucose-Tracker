import type { ButtonHTMLAttributes } from 'react';

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-heading font-semibold ' +
  'transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:not-disabled:bg-primary-strong',
  secondary: 'border border-control bg-canvas text-ink hover:not-disabled:bg-surface',
  danger: 'bg-danger text-on-danger hover:not-disabled:bg-danger-strong',
  quiet: 'text-ink hover:not-disabled:bg-surface',
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

/** For links that should look like buttons. */
export function buttonClass(variant: ButtonVariant = 'primary', extra = ''): string {
  return `${BASE} ${VARIANTS[variant]} ${extra}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ variant, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
