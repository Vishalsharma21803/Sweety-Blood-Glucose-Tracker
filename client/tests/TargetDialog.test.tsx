import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { TargetDialog } from '../src/features/target/TargetDialog';
import { mockApi, renderPage } from './helpers';

it('checks the range, then saves it and closes', async () => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  const save = vi.fn((body: unknown) => ({ body: { target: body } }));
  mockApi({ 'PUT /api/my-target': save });
  renderPage(<TargetDialog target={null} onClose={onClose} />);

  const high = screen.getByLabelText('To');
  await user.type(screen.getByLabelText('From'), '160');
  await user.type(high, '80');
  await user.click(screen.getByRole('button', { name: 'Save range' }));
  expect(high).toHaveAccessibleDescription('The upper number must be higher than the lower one.');
  expect(save).not.toHaveBeenCalled();

  await user.clear(high);
  await user.type(high, '180');
  await user.click(screen.getByRole('button', { name: 'Save range' }));
  expect(save).toHaveBeenCalledWith({ low: 160, high: 180 });
  await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
});
