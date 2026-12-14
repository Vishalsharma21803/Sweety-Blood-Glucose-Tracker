import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DayDemo } from '../src/features/landing/DayDemo';
import { getLinePath, getStageGeometry } from '../src/features/scene/stageGeometry';
import { renderPage } from './helpers';

const point = (name: string) => screen.getByRole('slider', { name });

describe('the example day', () => {
  it('moves a point with the keyboard and works out the figures again', async () => {
    const user = userEvent.setup();
    renderPage(<DayDemo />);
    expect(screen.getByText(/^Highest 156, lowest 98, average 129.3/)).toBeInTheDocument();

    act(() => point('After dinner').focus());
    await user.keyboard('{PageUp}{PageUp}{PageUp}{PageUp}{ArrowDown}');
    expect(point('After dinner')).toHaveAttribute('aria-valuetext', '160 mg/dl');
    expect(screen.getByText(/^Highest 160, lowest 98, average 139.0/)).toBeInTheDocument();
  });

  it('keeps a point inside the picture', async () => {
    const user = userEvent.setup();
    renderPage(<DayDemo />);
    act(() => point('After lunch').focus());
    await user.keyboard('{End}{ArrowUp}');
    expect(point('After lunch')).toHaveAttribute('aria-valuenow', '220');
    await user.keyboard('{Home}');
    expect(point('After lunch')).toHaveAttribute('aria-valuenow', '70');
  });

  it('plays by itself until a visitor takes over', async () => {
    const user = userEvent.setup();
    renderPage(<DayDemo />);
    // The figures belong to the end of the day.
    expect(screen.queryByText('Average 129.3')).not.toBeInTheDocument();

    act(() => point('After breakfast').focus());
    expect(screen.getByText('Average 129.3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Play the animation' }));
    await user.click(screen.getByRole('button', { name: 'Pause the animation' }));
    expect(screen.getByRole('button', { name: 'Play the animation' })).toBeInTheDocument();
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
