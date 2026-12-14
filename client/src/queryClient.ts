import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from './api/client';
import { setSession } from './features/auth/session';

/** Also used by tests, so that each one starts with an empty cache. */
export function createQueryClient(): QueryClient {
  // When the login has expired, drop the session. The page guard then opens the login page.
  const handleError = (error: unknown) => {
    if (error instanceof ApiError && error.code === 'NOT_LOGGED_IN') setSession(queryClient, null);
  };

  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        // Retry once when the server is unreachable or failing, but not on a clear refusal.
        retry: (failures, error) =>
          failures < 1 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      },
    },
  });
  return queryClient;
}
