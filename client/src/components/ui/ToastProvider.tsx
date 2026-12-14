import { CircleCheck } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { DURATION, EASE_ARRIVE } from '../../constants/motion';
import { ToastContext } from './toast';

const VISIBLE_MS = 5000;

/** One short message at the bottom of the screen. A new one replaces the last. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string }>();
  const showToast = useCallback(
    (message: string) => setToast((last) => ({ id: (last?.id ?? 0) + 1, message })),
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={showToast}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-5 z-20 flex justify-center"
      >
        <AnimatePresence mode="wait">
          {toast && (
            <m.p
              key={toast.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8, transition: { duration: DURATION.fast } }}
              transition={{ duration: DURATION.base, ease: EASE_ARRIVE }}
              className="flex items-center gap-2.5 rounded-lg bg-ink px-4 py-3 font-medium text-canvas"
            >
              <CircleCheck aria-hidden className="size-5 shrink-0" />
              {toast.message}
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}
