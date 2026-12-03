import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import HomeScreen from '../index';

describe('HomeScreen (Slice 0)', () => {
  it('starts in private-by-default mode and reveals minimal projection only on opt-in', async () => {
    await render(<HomeScreen />);

    expect(screen.getByText('Il tuo ritmo di oggi')).toBeTruthy();
    expect(screen.getByTestId('projection-preview')).toHaveTextContent(
      'Nessun dato condiviso: la proiezione verso le cerchie è null.'
    );

    await fireEvent.press(screen.getByTestId('toggle-visibility-button'));

    expect(screen.getByTestId('projection-preview')).toHaveTextContent(
      'Le tue cerchie vedono solo: fase "follicular" (nessuna data o nota privata).'
    );
  });

  it('advances simulated cycle day when pressing +5 giorni', async () => {
    await render(<HomeScreen />);

    expect(screen.getByTestId('cycle-day-label')).toHaveTextContent('Giorno 8 di 28');
    await fireEvent.press(screen.getByTestId('next-phase-button'));
    expect(screen.getByTestId('cycle-day-label')).toHaveTextContent('Giorno 13 di 28');
  });
});
