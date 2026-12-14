import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { domAnimation, LazyMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { ToastProvider } from '../src/components/ui/ToastProvider';
import { setSession } from '../src/features/auth/session';
import { createQueryClient } from '../src/queryClient';

/** Shows a page the way the app does, optionally for a logged-in patient. */
export function renderPage(
  page: ReactNode,
  { path = '/', loggedIn = false }: { path?: string; loggedIn?: boolean } = {},
) {
  const queryClient = createQueryClient();
  if (loggedIn) {
    setSession(queryClient, {
      user: { id: 1, name: 'Asha', email: 'asha@example.com', role: 'patient' },
      timezone: 'Asia/Kolkata',
    });
  }
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <LazyMotion features={domAnimation}>
          <ToastProvider>{page}</ToastProvider>
        </LazyMotion>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

type Answer = { status?: number; body?: unknown };

/** Answers API calls. Keys look like 'GET /api/today', without the query string. */
export function mockApi(answers: Record<string, (body: unknown) => Answer>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input).split('?')[0];
    const answer = answers[`${init?.method ?? 'GET'} ${url}`];
    if (!answer) throw new Error(`Unexpected request: ${init?.method} ${url}`);
    const { status = 200, body } = answer(init?.body ? JSON.parse(String(init.body)) : undefined);
    return new Response(status === 204 ? null : JSON.stringify(body), { status });
  });
}

export const apiError = (code: string, message: string, fields?: Record<string, string>) => ({
  error: { code, message, fields },
});
