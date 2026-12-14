import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { TodayPage } from '../src/pages/TodayPage';
import type { Reading } from '../src/types';
import { todayIn } from '../src/utils/dates';
import { apiError, mockApi, renderPage } from './helpers';

const today = todayIn('Asia/Kolkata');
const morning: Reading = { id: 1, date: today, slot: 'morning', value: 98 };
const overview = (readings: Reading[]) => ({
  body: {
    date: today,
    readings,
    week: [{ date: today, count: readings.length, average: 98 }],
    daysInARow: 3,
  },
});

it('saves a reading in its place and shows it', async () => {
  const user = userEvent.setup();
  const readings = [morning];
  const create = vi.fn((body: unknown) => {
    const reading = { id: 2, ...(body as Omit<Reading, 'id'>) };
    readings.push(reading);
    return { status: 201, body: { reading } };
  });
  mockApi({ 'GET /api/today': () => overview(readings), 'POST /api/readings': create });
  renderPage(<TodayPage />, { loggedIn: true });

  expect(await screen.findByRole('button', { name: 'Edit Morning (fasting)' })).toBeVisible();
  await user.type(screen.getByLabelText('After lunch'), '140');
  await user.click(screen.getByRole('button', { name: 'Save After lunch' }));

  expect(create).toHaveBeenCalledWith({ date: today, slot: 'after_lunch', value: 140 });
  expect(await screen.findByRole('button', { name: 'Edit After lunch' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Edit After lunch' })).toHaveFocus();
  expect(screen.getByText('After lunch saved: 140 mg/dl.')).toBeInTheDocument();
});

it('checks the number before sending it', async () => {
  const user = userEvent.setup();
  mockApi({ 'GET /api/today': () => overview([]) });
  renderPage(<TodayPage />, { loggedIn: true });

  const input = await screen.findByLabelText('After dinner');
  const save = screen.getByRole('button', { name: 'Save After dinner' });
  await user.click(save);
  expect(input).toHaveAccessibleDescription('Please enter a glucose value.');
  await user.type(input, '700');
  await user.click(save);
  expect(input).toHaveAccessibleDescription('Value must be between 40 and 600 mg/dl.');
});

it('keeps the number when the server refuses it', async () => {
  const user = userEvent.setup();
  const message = 'You already have an After dinner reading for this date.';
  mockApi({
    'GET /api/today': () => overview([]),
    'POST /api/readings': () => ({
      status: 409,
      body: apiError('SLOT_TAKEN', message, { slot: message }),
    }),
  });
  renderPage(<TodayPage />, { loggedIn: true });

  const input = await screen.findByLabelText('After dinner');
  await user.type(input, '140');
  await user.click(screen.getByRole('button', { name: 'Save After dinner' }));
  expect(await screen.findByText(message)).toBeVisible();
  expect(input).toHaveValue('140');
});

it('follows the date of the server when the clock of the device is wrong', async () => {
  const user = userEvent.setup();
  const create = vi.fn(() => ({
    status: 201,
    body: { reading: { id: 1, date: '2026-10-14', slot: 'morning', value: 99 } },
  }));
  mockApi({
    'GET /api/today': () => ({ body: { ...overview([]).body, date: '2026-10-14' } }),
    'POST /api/readings': create,
  });
  renderPage(<TodayPage />, { loggedIn: true });

  expect(await screen.findByText('Wednesday, 14 Oct 2026')).toBeVisible();
  await user.type(screen.getByLabelText('Morning (fasting)'), '99');
  await user.click(screen.getByRole('button', { name: 'Save Morning (fasting)' }));
  expect(create).toHaveBeenCalledWith({ date: '2026-10-14', slot: 'morning', value: 99 });
});
