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
      await screen.findByText('Spazio strettamente privato · Solo per te')
    ).toBeTruthy();
  });

  it('can add a new diary entry and display it', async () => {
    await renderDiaryWithAuth();

    const dateInputs = await screen.findAllByPlaceholderText('YYYY-MM-DD');
    await fireEvent.changeText(dateInputs[2], '2026-12-04');
    await fireEvent.press(screen.getByText('Serena'));
    await fireEvent.changeText(
      screen.getByPlaceholderText('Altro sintomo...'),
      'stanchezza'
    );
    await fireEvent.press(screen.getByText('+ Aggiungi'));
    await fireEvent.changeText(
      screen.getByPlaceholderText('Scrivi un pensiero libero...'),
      'Giornata tranquilla e riposante.'
    );
    await fireEvent.press(screen.getByText('Salva nel diario'));

    expect(
      await screen.findByText('Pensiero salvato nel tuo spazio privato.')
    ).toBeTruthy();
    expect(screen.getByText('2026-12-04')).toBeTruthy();
    expect(screen.getAllByText('Serena').length).toBeGreaterThanOrEqual(2);
  });
});