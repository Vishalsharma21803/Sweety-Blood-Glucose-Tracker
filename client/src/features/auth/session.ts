import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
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

/** Today's date as the server sees it. */
export function useToday(): string {
  return todayIn(useActiveSession().timezone);
}

function useActiveSession(): Session {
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
