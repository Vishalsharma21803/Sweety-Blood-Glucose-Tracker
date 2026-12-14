import type { ButtonHTMLAttributes } from 'react';

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-heading font-semibold ' +
  'transition-[color,background-color,transform] duration-120 active:not-disabled:translate-y-px disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:not-disabled:bg-primary-strong',
  secondary: 'border border-control bg-canvas text-ink hover:not-disabled:bg-surface',
  danger: 'bg-danger text-on-danger hover:not-disabled:bg-danger-strong',
  /** For the coloured areas, where the theme's own colours may not stand out. */
  onDark: 'bg-on-dark text-on-light hover:not-disabled:bg-day',
  outlineOnDark: 'border border-on-dark text-on-dark hover:not-disabled:bg-night-hill',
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
