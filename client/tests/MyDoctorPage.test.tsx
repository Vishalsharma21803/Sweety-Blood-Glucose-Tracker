import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { MyDoctorPage } from '../src/pages/MyDoctorPage';
import type { Doctor } from '../src/types';
import { mockApi, renderPage } from './helpers';

const rao: Doctor = {
  id: 5,
  name: 'Dr. Rao',
  specialty: 'Endocrinology',
  clinic: 'City Clinic',
  isDemo: false,
};
const demo: Doctor = { ...rao, id: 6, name: 'Dr. Demo', isDemo: true };

function setup(doctors: Doctor[]) {
  const link = vi.fn(() => ({ body: { doctor: doctors[0] } }));
  const fetch = mockApi({
    'GET /api/my-doctor': () => ({ body: { doctor: null } }),
    'GET /api/doctors': () => ({
      body: {
        doctors,
        pagination: { page: 1, limit: 12, total: doctors.length, totalPages: 1 },
      },
    }),
    'PUT /api/my-doctor': link,
  });
  renderPage(<MyDoctorPage />, { loggedIn: true });
  return { link, fetch, user: userEvent.setup() };
}

it('asks before sharing, then shows the doctor', async () => {
  const { user, link } = setup([rao]);
  await user.click(await screen.findByRole('button', { name: 'Share my reports with Dr. Rao' }));

  const dialog = screen.getByRole('dialog', { name: 'Share with Dr. Rao?' });
  expect(within(dialog).getByText(/has not checked that this person is a doctor/)).toBeVisible();
  expect(link).not.toHaveBeenCalled();

  await user.click(within(dialog).getByRole('button', { name: 'Share my reports' }));
  expect(link).toHaveBeenCalledWith({ doctorId: 5 });
  expect(await screen.findByText('You share with Dr. Rao')).toBeVisible();
});

it('warns about demo accounts', async () => {
  const { user } = setup([demo]);
  await user.click(await screen.findByRole('button', { name: 'Share my reports with Dr. Demo' }));
  expect(screen.getByText(/do not share real readings here/)).toBeVisible();
});

it('sends the search to the server', async () => {
  const { user, fetch } = setup([]);
  await user.type(await screen.findByLabelText('Find your doctor'), 'rao & co');
  await vi.waitFor(() =>
    expect(fetch).toHaveBeenCalledWith('/api/doctors?search=rao+%26+co&page=1', expect.anything()),
  );
  expect(screen.getByText('No doctor found')).toBeVisible();
});
