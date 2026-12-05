import { fireEvent, render, screen } from '@testing-library/react-native';

import { AuthProvider } from '@/features/auth/AuthContext';
import type { AuthService } from '@/features/auth/authService';
import { LocalDemoAuthService } from '@/features/auth/authService';
import { InMemoryProfileRepository } from '@/features/auth/profileRepository';
import { TrackingProvider } from '@/features/tracking/TrackingContext';
import DiaryScreen from '../diary';

function createAuthenticatedDemoAuthService(): AuthService {
const demoUser = { id: 'user-demo-1', email: 'maya@example.com' };
return new LocalDemoAuthService(demoUser);
}

function renderDiaryWithAuth() {
  return render(
    <AuthProvider
      authService={createAuthenticatedDemoAuthService()}
      profileRepository={new InMemoryProfileRepository()}
    >
      <TrackingProvider>
        <DiaryScreen />
      </TrackingProvider>
    </AuthProvider>
  );
}

describe('DiaryScreen', () => {
  it('shows privacy banner text', async () => {
    await renderDiaryWithAuth();

    expect(
      screen.getByText('Spazio strettamente privato — visibile solo a te')
    ).toBeTruthy();
  });

  it('can add a new diary entry and display it', async () => {
    await renderDiaryWithAuth();

    await fireEvent.changeText(
      screen.getByPlaceholderText('Data inizio (YYYY-MM-DD)'),
      '2026-12-04'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Umore / Mood'),
      'serene'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Tag sintomi (comma)'),
      'stanchezza, lieve mal di testa'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Riflessione'),
      'Giornata tranquilla e riposante.'
    );

    await fireEvent.press(screen.getByText('Salva nel diario'));

    expect(await screen.findByText('2026-12-04')).toBeTruthy();
    expect(screen.getByText('serene')).toBeTruthy();
    expect(screen.getByText('Giornata tranquilla e riposante.')).toBeTruthy();
  });
});