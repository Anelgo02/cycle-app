import { fireEvent, render, screen } from '@testing-library/react-native';

import { AuthProvider } from '@/features/auth/AuthContext';
import { InMemoryAuthService } from '@/features/auth/authService';
import { InMemoryProfileRepository } from '@/features/auth/profileRepository';
import { GoalsProvider } from '@/features/goals/GoalsContext';
import { TrackingProvider } from '@/features/tracking/TrackingContext';
import GoalsScreen from '../goals';

async function renderGoalsScreen() {
  const authService = new InMemoryAuthService();
  await authService.signInDemo();

  return render(
    <AuthProvider
      authService={authService}
      profileRepository={new InMemoryProfileRepository()}
    >
      <TrackingProvider>
        <GoalsProvider>
          <GoalsScreen />
        </GoalsProvider>
      </TrackingProvider>
    </AuthProvider>
  );
}

describe('GoalsScreen', () => {
  it('renders header, privacy badge and phase suggestions', async () => {
    await renderGoalsScreen();

    expect(
      await screen.findByText('Obiettivi sincronizzati con le fasi')
    ).toBeTruthy();
    expect(
      screen.getByText('Spazio privato · Obiettivi adattabili senza penalità')
    ).toBeTruthy();
    expect(screen.getAllByText('Aggiungi questo obiettivo').length).toBe(2);
  });

  it('adopts a phase suggestion and adds it to the goals list', async () => {
    await renderGoalsScreen();

    const adoptButtons = await screen.findAllByTestId(/adopt-/);
    await fireEvent.press(adoptButtons[0]);

    const matches = await screen.findAllByText(
      'Buttate giù 3 idee per un progetto che ti incuriosisce'
    );
    expect(matches.length).toBeGreaterThanOrEqual(2);
  });

  it('transitions a goal gently without penalty', async () => {
    await renderGoalsScreen();

    const pauseButtons = await screen.findAllByText('Rimanda gentilmente');
    await fireEvent.press(pauseButtons[0]);

    expect(
      await screen.findByText(
        'Rimandato senza penalità: il tuo ritmo cambia ed è normale così.'
      )
    ).toBeTruthy();
  });
});