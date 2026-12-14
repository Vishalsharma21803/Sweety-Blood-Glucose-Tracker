import { LogOut } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router';
import { getErrorMessage } from '../../api/client';
import { ROUTES } from '../../constants/routes';
import { useLogout, useUser } from '../../features/auth/session';
import type { Role } from '../../types';
import { Alert } from '../ui/Alert';
import { Logo } from './Logo';
import { AppFooter } from './SiteFooter';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS: Record<Role, { to: string; label: string }[]> = {
  patient: [
    { to: ROUTES.today, label: 'Today' },
    { to: ROUTES.readings, label: 'Readings' },
    { to: ROUTES.reports, label: 'Reports' },
    { to: ROUTES.myDoctor, label: 'My doctor' },
  ],
  doctor: [{ to: ROUTES.patients, label: 'Patients' }],
};

export function AppLayout() {
  const user = useUser();
  const logout = useLogout();

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-canvas focus:p-3"
      >
        Skip to content
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 pt-2 sm:px-6 md:pt-0">
          <Link to={ROUTES.home} aria-label="Sweety home" className="rounded-md py-1">
            <Logo />
          </Link>
          <nav
            aria-label="Main"
            className="order-last -mx-1.5 flex min-[22.5rem]:-mx-2 w-full md:order-none md:mx-0 md:w-auto"
          >
            {NAV_ITEMS[user.role].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="border-b-2 border-transparent px-1.5 py-3 whitespace-nowrap min-[22.5rem]:px-2 font-heading font-medium text-muted hover:text-ink aria-[current=page]:border-primary aria-[current=page]:text-ink md:px-3 md:py-5"
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex min-w-0 items-center gap-1">
            <span className="hidden max-w-48 truncate text-muted sm:block md:hidden lg:block">
              {user.name}
            </span>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 font-heading font-medium hover:bg-surface"
            >
              <LogOut aria-hidden className="size-5" />
              Log out
            </button>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl grow px-4 py-8 sm:px-6 sm:py-10">
        {logout.isError && (
          <div className="mb-6">
            <Alert>You are still logged in. {getErrorMessage(logout.error)}</Alert>
          </div>
        )}
        <Outlet />
      </main>
      <AppFooter />
    </div>
  );
}
