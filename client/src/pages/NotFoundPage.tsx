import { Link } from 'react-router';
import { Logo } from '../components/layout/Logo';
import { ThemeToggle } from '../components/layout/ThemeToggle';
import { buttonClass } from '../components/ui/Button';
import { ROUTES } from '../constants/routes';
import { StillLife } from '../features/scene/StillLife';
import { usePageTitle } from '../hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between px-4 py-3 sm:px-6">
        <Link to={ROUTES.home} aria-label="Sweety home" className="rounded-md py-1.5">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <main className="mx-auto w-full max-w-6xl grow px-4 py-12 sm:px-6 sm:py-20">
        <h1 className="max-w-2xl text-4xl leading-tight font-extrabold tracking-tight sm:text-6xl">
          No reading at this address
        </h1>
        <p className="mt-4 mb-7 text-lg text-muted">
          The address may be mistyped, or the page has moved.
        </p>
        <Link to={ROUTES.home} className={buttonClass()}>
          Go to the start page
        </Link>
      </main>
      <div aria-hidden className="relative h-56 overflow-hidden bg-day sm:h-72">
        <svg
          viewBox="0 0 100 10"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-12 h-10 w-full"
          fill="none"
        >
          <path d="M0 5H100" stroke="#0f172a" strokeWidth="5" vectorEffect="non-scaling-stroke" />
        </svg>
        <StillLife
          slot="morning"
          className="absolute bottom-0 left-1/2 w-60 -translate-x-1/2 sm:w-72"
        />
      </div>
    </div>
  );
}
