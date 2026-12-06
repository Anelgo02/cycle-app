import { render, screen, fireEvent } from '@testing-library/react-native';

import GoalsScreen from '../goals';
import { AuthProvider } from '@/features/auth/AuthContext';
import { TrackingProvider } from '@/features/tracking/TrackingContext';
import { GoalsProvider } from '@/features/goals/GoalsContext';
import { LocalDemoAuthService } from '@/features/auth/authService';
import { InMemoryProfileRepository } from '@/features/auth/profileRepository';

async function renderWithProviders() {
  const demoUser = { id: 'user-demo-1', email: 'maya@example.com' };
  const authService = new LocalDemoAuthService(demoUser);

  return await render(
    <AuthProvider
      authService={authService}
      profileRepository={new InMemoryProfileRepository()}
    >
      <TrackingProvider>
        <GoalsProvider>
          <GoalsScreen />
        </GoalsProvider>
      </TrackingProvider>
    </AuthProvider>,
  );
}

describe('GoalsScreen', () => {
  it('renders header, banner and suggestions for current phase', async () => {
    await renderWithProviders();
    expect(screen.getByText('Goal')).toBeTruthy();
    expect(
      screen.getByText('Spazio privato · Obiettivi adattabili senza penalità'),
    ).toBeTruthy();
    const adoptButtons = await screen.findAllByTestId(/adopt-/);
    expect(adoptButtons.length).toBeGreaterThan(0);
  });

  it('creates a new goal and shows it in the list', async () => {
    await renderWithProviders();
    const adoptBtns = await screen.findAllByTestId(/adopt-/);
    await fireEvent.press(adoptBtns[0]);
    const matches = await screen.findAllByText('Buttate giù 3 idee per un progetto che ti incuriosisce');
    expect(matches.length).toBeGreaterThanOrEqual(2);
  });

  it('transitions goal to paused gently and shows adapted message', async () => {
    await renderWithProviders();
    const adoptBtns = await screen.findAllByTestId(/adopt-/);
    await fireEvent.press(adoptBtns[0]);
const pauseBtns = await screen.findAllByText('Rimanda con cura');
await fireEvent.press(pauseBtns[0]);
    const message = await screen.findByText('Rimandato senza penalità: il tuo ritmo cambia ed è normale così.');
    expect(message).toBeTruthy();
  });
});