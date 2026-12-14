import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { SignupPage } from '../src/pages/SignupPage';
import { apiError, mockApi, renderPage } from './helpers';

const SESSION = {
  user: { id: 1, name: 'Asha', email: 'asha@example.com', role: 'patient' },
  timezone: 'Asia/Kolkata',
};

async function fillAccount(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Name'), 'Asha');
  await user.type(screen.getByLabelText('Email'), 'asha@example.com');
  await user.type(screen.getByLabelText('Password'), 'long-enough');
}

it('creates a patient without asking for a specialty', async () => {
  const user = userEvent.setup();
  const register = vi.fn(() => ({ status: 201, body: SESSION }));
  mockApi({ 'POST /api/auth/register': register });
  renderPage(<SignupPage />);

  expect(screen.queryByLabelText('Specialty')).not.toBeInTheDocument();
  await fillAccount(user);
  await user.click(screen.getByRole('button', { name: 'Create account' }));
  expect(register).toHaveBeenCalledWith({
    name: 'Asha',
    email: 'asha@example.com',
    password: 'long-enough',
    role: 'patient',
  });
});

it('asks doctors for more and shows what the server refuses', async () => {
  const user = userEvent.setup();
  const register = vi.fn(() => ({
    status: 400,
    body: apiError('VALIDATION_ERROR', 'x', { clinic: 'Please enter your clinic.' }),
  }));
  mockApi({ 'POST /api/auth/register': register });
  renderPage(<SignupPage />);

  await user.click(screen.getByRole('radio', { name: 'Doctor' }));
  await fillAccount(user);
  await user.type(screen.getByLabelText('Specialty'), 'Endocrinology');
  await user.click(screen.getByRole('button', { name: 'Create account' }));

  expect(register).toHaveBeenCalledWith(
    expect.objectContaining({ role: 'doctor', specialty: 'Endocrinology', clinic: '' }),
  );
  expect(await screen.findByText('Please enter your clinic.')).toBeVisible();
});

it('starts with doctor when the link says so', () => {
  renderPage(<SignupPage />, { path: '/signup?role=doctor' });
  expect(screen.getByRole('radio', { name: 'Doctor' })).toBeChecked();
});

it('can show the password', async () => {
  const user = userEvent.setup();
  renderPage(<SignupPage />);
  const password = screen.getByLabelText('Password');
  expect(password).toHaveAttribute('type', 'password');
  await user.click(screen.getByRole('button', { name: 'Show password' }));
  expect(password).toHaveAttribute('type', 'text');
});
