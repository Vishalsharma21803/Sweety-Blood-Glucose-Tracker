import { screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ReadingsPage } from '../src/pages/ReadingsPage';
import { mockApi, renderPage } from './helpers';

it('opens the last page when the page number in the address is far too large', async () => {
  const fetch = mockApi({
    'GET /api/readings': () => ({
      body: {
        readings: [{ id: 1, date: '2026-10-15', slot: 'morning', value: 98 }],
        pagination: { page: 2, limit: 20, total: 21, totalPages: 2 },
      },
    }),
  });
  renderPage(<ReadingsPage />, { path: '/readings?page=99999999999', loggedIn: true });

  expect(await screen.findByText('21 in total')).toBeVisible();
  const pages = () =>
    fetch.mock.calls.map(([url]) =>
      Number(new URL(String(url), 'http://x').searchParams.get('page')),
    );
  await waitFor(() => expect(pages().at(-1)).toBe(2));
  // The API refuses anything larger.
  expect(Math.max(...pages())).toBeLessThanOrEqual(1_000_000);
});
