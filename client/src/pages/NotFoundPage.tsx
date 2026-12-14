import { Link } from 'react-router';
import { buttonClass } from '../components/ui/Button';
import { ROUTES } from '../constants/routes';
import { usePageTitle } from '../hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <main className="mx-auto max-w-md px-4 py-20">
      <h1 className="text-3xl">Page not found</h1>
      <p className="mt-2 mb-6 text-muted">The address may be mistyped, or the page has moved.</p>
      <Link to={ROUTES.home} className={buttonClass()}>
        Go to the start page
      </Link>
    </main>
  );
}
