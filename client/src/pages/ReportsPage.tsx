import { Target as TargetIcon } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { OWN_REPORTS } from '../api/reports';
import { Button } from '../components/ui/Button';
import { LoadError } from '../components/ui/LoadError';
import { useToday } from '../features/auth/session';
import { ReportsView } from '../features/reports/ReportsView';
import { useTarget } from '../features/target/queries';
import { TargetDialog } from '../features/target/TargetDialog';
import { usePageTitle } from '../hooks/usePageTitle';

export function ReportsPage() {
  usePageTitle('Reports');
  const today = useToday();
  const targetQuery = useTarget();
  const target = targetQuery.data?.target ?? null;
  const [isEditing, setIsEditing] = useState(false);

  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight sm:text-4xl">Reports</h1>
      <ReportsView
        basePath={OWN_REPORTS}
        today={today}
        target={target}
        targetControl={
          targetQuery.isError ? (
            <LoadError error={targetQuery.error} onRetry={() => void targetQuery.refetch()} />
          ) : (
            <Button
              variant="secondary"
              disabled={targetQuery.isPending}
              onClick={() => setIsEditing(true)}
            >
              <TargetIcon aria-hidden className="size-5" />
              {target ? 'Change target range' : 'Set target range'}
            </Button>
          )
        }
      />
      <AnimatePresence>
        {isEditing && <TargetDialog target={target} onClose={() => setIsEditing(false)} />}
      </AnimatePresence>
    </>
  );
}
