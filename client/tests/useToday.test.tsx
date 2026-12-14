import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { setSession, useToday } from '../src/features/auth/session';
import { ReadingForm } from '../src/features/readings/ReadingForm';
import { createQueryClient } from '../src/queryClient';

function TodaysForm() {
  return <ReadingForm today={useToday()} submitLabel="Save" onSubmit={async () => {}} />;
}

beforeEach(() => {
  // 23:59 in India.
  vi.useFakeTimers({ now: new Date('2026-10-15T18:29:00Z') });
});
afterEach(() => {
  vi.useRealTimers();
});

it('moves an untouched form to the new day when the tab stays open past midnight', () => {
  const queryClient = createQueryClient();
  setSession(queryClient, {
    user: { id: 1, name: 'Asha', email: 'asha@example.com', role: 'patient' },
    timezone: 'Asia/Kolkata',
  });
  render(
    <QueryClientProvider client={queryClient}>
      <TodaysForm />
    </QueryClientProvider>,
  );
  const date = screen.getByLabelText('Date');
  expect(date).toHaveValue('2026-10-15');

  act(() => vi.advanceTimersByTime(2 * 60_000));

  expect(date).toHaveValue('2026-10-16');
  expect(date).toHaveAttribute('max', '2026-10-16');
});
