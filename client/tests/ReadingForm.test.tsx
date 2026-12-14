import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../src/api/client';
import { ReadingForm } from '../src/features/readings/ReadingForm';
import type { Reading, ReadingInput } from '../src/types';

const TODAY = '2026-10-15';

type SubmitHandler = (input: ReadingInput) => Promise<unknown>;

function setup(options: { reading?: Reading; onSubmit?: SubmitHandler } = {}) {
  const { reading, onSubmit = vi.fn<SubmitHandler>().mockResolvedValue(undefined) } = options;
  render(<ReadingForm today={TODAY} submitLabel="Save" reading={reading} onSubmit={onSubmit} />);
  return {
    onSubmit,
    user: userEvent.setup(),
    value: screen.getByLabelText('Glucose value'),
    date: screen.getByLabelText('Date'),
    save: screen.getByRole('button', { name: 'Save' }),
  };
}

describe('ReadingForm checks before sending', () => {
  it('asks for a value', async () => {
    const { user, save, value, onSubmit } = setup();
    await user.click(save);
    expect(value).toHaveAccessibleDescription('Please enter a glucose value.');
    expect(value).toBeInvalid();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    ['39', 'Value must be between 40 and 600 mg/dl.'],
    ['601', 'Value must be between 40 and 600 mg/dl.'],
    ['120.5', 'Value must be a whole number.'],
    ['abc', 'Value must be a whole number.'],
  ])('refuses %s', async (typed, message) => {
    const { user, save, value, onSubmit } = setup();
    await user.type(value, typed);
    await user.click(save);
    expect(screen.getByText(message)).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('refuses a future date', async () => {
    const { user, save, value, date, onSubmit } = setup();
    await user.type(value, '120');
    await user.clear(date);
    await user.type(date, '2026-10-16');
    await user.click(save);
    expect(screen.getByText('Date cannot be in the future.')).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('ReadingForm sending', () => {
  it('sends the reading and clears the value for the next one', async () => {
    const { user, save, value, onSubmit } = setup();
    await user.click(screen.getByRole('radio', { name: 'After lunch' }));
    await user.type(value, '140');
    await user.click(save);
    expect(onSubmit).toHaveBeenCalledWith({ date: TODAY, slot: 'after_lunch', value: 140 });
    expect(value).toHaveValue('');
  });

  it('shows the reason when the server refuses', async () => {
    const message = 'You already have an After lunch reading for this date.';
    const onSubmit = vi
      .fn()
      .mockRejectedValue(new ApiError(409, 'SLOT_TAKEN', message, { slot: message }));
    const { user, save, value } = setup({ onSubmit });
    await user.type(value, '140');
    await user.click(save);
    expect(await screen.findByText(message)).toBeVisible();
    expect(value).toHaveValue('140');
  });

  it('cannot be sent twice while saving', async () => {
    let finish = () => {};
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const { user, save, value } = setup({ onSubmit });
    await user.type(value, '140');
    await user.click(save);
    expect(save).toBeDisabled();
    finish();
    await vi.waitFor(() => expect(save).toBeEnabled());
  });

  it('starts with the current values when editing', () => {
    const { value, date } = setup({
      reading: { id: 7, date: '2026-10-01', slot: 'after_dinner', value: 155 },
    });
    expect(date).toHaveValue('2026-10-01');
    expect(value).toHaveValue('155');
    expect(screen.getByRole('radio', { name: 'After dinner' })).toBeChecked();
  });
});
