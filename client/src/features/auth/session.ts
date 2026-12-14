import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { getSession, login, logout, register } from '../../api/auth';
import type { Session, User } from '../../types';
import { todayIn } from '../../utils/dates';

const SESSION_KEY = ['session'];

/**
 * Switches to another session. Everything fetched for the previous user is
 * removed, so the next person on this browser never sees it.
 */
export function setSession(queryClient: QueryClient, session: Session | null) {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== SESSION_KEY[0] });
  queryClient.setQueryData(SESSION_KEY, session);
}

export function useSession() {
  return useQuery({ queryKey: SESSION_KEY, queryFn: getSession, staleTime: Infinity });
}

/** Only for pages that need a login. */
export function useUser(): User {
  return useActiveSession().user;
}

const DAY_CHECK_INTERVAL_MS = 30_000;

/** Today's date as the server sees it. Moves on at midnight, also in a tab that stays open. */
export function useToday(): string {
  const { timezone } = useActiveSession();
  const [today, setToday] = useState(() => todayIn(timezone));

  useEffect(() => {
    const update = () => setToday(todayIn(timezone));
    const timer = setInterval(update, DAY_CHECK_INTERVAL_MS);
    // Browsers pause timers in background tabs, so also check when the tab is opened again.
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [timezone]);

  return today;
}

export function useActiveSession(): Session {
  const { data } = useSession();
  if (!data) throw new Error('This page needs a logged-in user.');
  return data;
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: (session) => setSession(queryClient, session),
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: register,
    onSuccess: (session) => setSession(queryClient, session),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => setSession(queryClient, null),
  });
}
