import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { DayDemo } from '../src/features/landing/DayDemo';
import { getLinePath, getStageGeometry } from '../src/features/scene/stageGeometry';
import { renderPage } from './helpers';

const figure = (name: string) => screen.getByText(name).nextElementSibling;

describe('the example day', () => {
  beforeEach(() => void renderPage(<DayDemo />));

  it('works out the figures again after a change', async () => {
    const user = userEvent.setup();
    expect(figure('Average')).toHaveTextContent('129.3');
    const dinner = screen.getByLabelText('After dinner');
    await user.clear(dinner);
    await expect.poll(() => figure('Readings')?.textContent).toBe('3');
    await user.type(dinner, '200');
    await expect.poll(() => figure('Highest')?.textContent).toBe('200');
    await expect.poll(() => figure('Average')?.textContent).toBe('149.0');
  });

  it('refuses the same values as the app and keeps the last figures', async () => {
    const user = userEvent.setup();
    const dinner = screen.getByLabelText('After dinner');
    await user.clear(dinner);
    await user.type(dinner, '700');
    await user.tab();
    expect(dinner).toHaveAccessibleDescription('Value must be between 40 and 600 mg/dl.');
    await expect.poll(() => figure('Highest')?.textContent).toBe('156');
  });

  it('can be emptied', async () => {
    const user = userEvent.setup();
    for (const input of screen.getAllByRole('textbox')) await user.clear(input);
    expect(figure('Highest')).toHaveTextContent('–');
    await expect.poll(() => figure('Readings')?.textContent).toBe('0');
  });
});

describe('the stage', () => {
  const stage = getStageGeometry(1200, 400);

  it('turns a height back into the same value', () => {
    for (const value of [60, 98, 156, 300]) {
      expect(stage.valueOfY(stage.yOfValue(value))).toBeCloseTo(value);
    }
  });

  it('keeps extreme values inside the picture', () => {
    expect(stage.yOfValue(600)).toBe(stage.yOfValue(300));
    expect(stage.yOfValue(40)).toBe(stage.yOfValue(60));
  });

  it('draws the line only as far as it has come', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 10, y: 20 },
      { x: 20, y: 0 },
    ];
    expect(getLinePath(points, -1)).toBe('');
    expect(getLinePath(points, 5)).toBe('M0 0L5 10');
    expect(getLinePath(points, 20)).toBe('M0 0L10 20L20 0');
  });
});
