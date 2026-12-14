import { useQuery } from '@tanstack/react-query';
import { getToday } from '../../api/today';

const RETRY_MS = 30_000;

/**
 * The date is part of the key, so a tab left open loads the new day after
 * midnight. The answer names the server's own date, which is the one that
 * counts. If this device's clock is ahead, ask again until both agree.
 */
export function useTodayOverview(today: string) {
  return useQuery({
    queryKey: ['today', today],
    queryFn: getToday,
    refetchInterval: ({ state }) => (state.data && state.data.date !== today ? RETRY_MS : false),
  });
}
