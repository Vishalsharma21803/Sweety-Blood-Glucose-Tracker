import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '../../components/layout/Logo';
import { ThemeToggle } from '../../components/layout/ThemeToggle';
import { ROUTES } from '../../constants/routes';

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="flex items-center justify-between px-4 py-3 sm:px-6">
        <Link to={ROUTES.home} aria-label="Sweety home" className="rounded-md py-1.5">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <main className="mx-auto w-full max-w-md px-4 py-8 sm:py-14">
        <div className="rounded-lg border border-line bg-canvas p-5 sm:p-8">
          <h1 className="mb-6 text-2xl">{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}
