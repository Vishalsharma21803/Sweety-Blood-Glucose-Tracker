import { OWN_REPORTS } from '../api/reports';
import { useToday } from '../features/auth/session';
import { ReportsView } from '../features/reports/ReportsView';
import { usePageTitle } from '../hooks/usePageTitle';

export function ReportsPage() {
  usePageTitle('Reports');
  const today = useToday();
  return (
    <>
      <h1 className="mb-6 text-3xl">Reports</h1>
      <ReportsView basePath={OWN_REPORTS} today={today} />
    </>
  );
}
