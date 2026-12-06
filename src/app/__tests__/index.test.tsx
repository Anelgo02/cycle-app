import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { AuthProvider } from '@/features/auth/AuthContext';
import { LocalDemoAuthService } from '@/features/auth/authService';
import { InMemoryProfileRepository } from '@/features/auth/profileRepository';
import HomeScreen from '../index';
import { TrackingProvider } from '@/features/tracking/TrackingContext';
import { GoalsProvider } from '@/features/goals/GoalsContext';

function renderHomeWithAuth() {
  return render(
    <AuthProvider
      authService={new LocalDemoAuthService()}
      profileRepository={new InMemoryProfileRepository()}
    >
      <GoalsProvider>
        <TrackingProvider>
          <HomeScreen />
        </TrackingProvider>
      </GoalsProvider>
    </AuthProvider>
  );
}

describe('HomeScreen', () => {
  it('starts in private-by-default mode and reveals minimal projection only on opt-in', async () => {
    await renderHomeWithAuth();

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
    await renderHomeWithAuth();

    expect(screen.getByTestId('cycle-day-label')).toHaveTextContent('Giorno 8 di 28');
    await fireEvent.press(screen.getByTestId('next-phase-button'));
    expect(screen.getByTestId('cycle-day-label')).toHaveTextContent('Giorno 13 di 28');
  });
});
