import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { expect, it } from 'vitest';
import { ROUTES } from '../src/constants/routes';
import { DemoButton } from '../src/features/auth/DemoButton';
import { LoginPage } from '../src/pages/LoginPage';
import { apiError, mockApi, renderPage } from './helpers';

const PAGES = (
  <Routes>
    <Route path="/" element={<DemoButton className="">Try the demo</DemoButton>} />
    <Route path={ROUTES.login} element={<LoginPage />} />
  </Routes>
);

const refuseLogin = () => ({
  status: 401,
  body: apiError('LOGIN_FAILED', 'Invalid email or password.'),
});

it('explains why the demo did not open from another page', async () => {
  const user = userEvent.setup();
  mockApi({ 'POST /api/auth/login': refuseLogin });
  renderPage(PAGES);

  await user.click(screen.getByRole('button', { name: 'Try the demo' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/demo accounts are not set up/);
});

it('tells a missing demo account apart from a wrong password', async () => {
  const user = userEvent.setup();
  mockApi({ 'POST /api/auth/login': refuseLogin });
  renderPage(PAGES, { path: ROUTES.login });

  await user.click(screen.getByRole('button', { name: 'Try demo doctor' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/demo accounts are not set up/);

  await user.type(screen.getByLabelText('Email'), 'doctor@demo.sweety.app');
  await user.type(screen.getByLabelText('Password'), 'wrong-password');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  expect(await screen.findByText('Invalid email or password.')).toBeVisible();
});

it('keeps the real reason when the demo fails for something else', async () => {
  const user = userEvent.setup();
  mockApi({
    'POST /api/auth/login': () => ({
      status: 429,
      body: apiError('TOO_MANY_ATTEMPTS', 'Too many attempts. Please try again in a few minutes.'),
    }),
  });
  renderPage(PAGES);

  await user.click(screen.getByRole('button', { name: 'Try the demo' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Too many attempts.');
});
