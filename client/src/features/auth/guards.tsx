import { Navigate, Outlet } from 'react-router';
import { LoadError } from '../../components/ui/LoadError';
import { Skeleton } from '../../components/ui/Skeleton';
import { ROUTES } from '../../constants/routes';
import type { Role } from '../../types';
import { useSession } from './session';

const HOME_BY_ROLE: Record<Role, string> = {
  patient: ROUTES.readings,
  doctor: ROUTES.home,
};

/** Shows the page only to the given role. Others go to their own start page. */
export function RequireRole({ role }: { role: Role }) {
  const session = useSession();

  if (session.isPending) return <PageSkeleton />;
  if (session.isError) {
    return (
      <div className="mx-auto max-w-md p-6">
        <LoadError error={session.error} onRetry={() => void session.refetch()} />
      </div>
    );
  }
  if (!session.data) return <Navigate to={ROUTES.login} replace />;
  if (session.data.user.role !== role) {
    return <Navigate to={HOME_BY_ROLE[session.data.user.role]} replace />;
  }
  return <Outlet />;
}

/** Login and signup. People who are already logged in go to their start page. */
export function GuestOnly() {
  const session = useSession();
  if (session.isPending) return <PageSkeleton />;
  if (session.data) return <Navigate to={HOME_BY_ROLE[session.data.user.role]} replace />;
  return <Outlet />;
}

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl p-6">
      <Skeleton className="h-64" />
    </div>
  );
}
