import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { calculateCycleSnapshot } from '@/domain/cycle/cycleEngine';
import { PhaseOverviewCard } from '../PhaseOverviewCard';

describe('PhaseOverviewCard', () => {
  const snapshot = calculateCycleSnapshot(
    { lastPeriodStartDate: '2026-11-01', cycleLength: 28, periodLength: 5 },
    '2026-11-08'
  );

  it('renders phase label, cycle day, goal guidance, and privacy-by-default notice', async () => {
    await render(<PhaseOverviewCard snapshot={snapshot} visibility="private" />);

    expect(screen.getByText('Fase Follicolare')).toBeTruthy();
    expect(screen.getByTestId('cycle-day-label')).toHaveTextContent('Giorno 8 di 28');
    expect(
      screen.getByTestId('privacy-status-text')
    ).toHaveTextContent('Privacy attiva: visibile solo a te');
  });

  it('shows minimal circle sharing state and invokes toggle handler', async () => {
    const onToggle = jest.fn();
    await render(
      <PhaseOverviewCard
        snapshot={snapshot}
        visibility="circles_only"
        onToggleVisibility={onToggle}
      />
    );

    expect(
      screen.getByTestId('privacy-status-text')
    ).toHaveTextContent('Cerchie: condividi solo la fase corrente');

    await fireEvent.press(screen.getByTestId('toggle-visibility-button'));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
