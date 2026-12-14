import { expect, it } from 'vitest';
import { setSession } from '../src/features/auth/session';
import { createQueryClient } from '../src/queryClient';

it("removes the previous user's data when the session changes", () => {
  const queryClient = createQueryClient();
  queryClient.setQueryData(['readings', 1], { readings: [{ id: 1, value: 120 }] });
  queryClient.setQueryData(['reports', '/reports', 'daily', '2026-10-15'], { count: 1 });

  setSession(queryClient, null);

  expect(queryClient.getQueryData(['readings', 1])).toBeUndefined();
  expect(queryClient.getQueriesData({ queryKey: ['reports'] })).toEqual([]);
  expect(queryClient.getQueryData(['session'])).toBeNull();
});
