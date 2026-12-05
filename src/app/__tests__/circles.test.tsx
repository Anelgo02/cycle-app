import { fireEvent, render, screen } from '@testing-library/react-native';

import { AuthProvider } from '@/features/auth/AuthContext';
import { LocalDemoAuthService } from '@/features/auth/authService';
import { InMemoryProfileRepository } from '@/features/auth/profileRepository';
import { CirclesProvider } from '@/features/circles/CirclesContext';
import { TrackingProvider } from '@/features/tracking/TrackingContext';
import CirclesScreen from '../circles';

async function renderCirclesWithAuth() {
  const demoUser = { id: 'user-demo-1', email: 'maya@example.com' };
  const authService = new LocalDemoAuthService(demoUser);

  return render(
    <AuthProvider
      authService={authService}
      profileRepository={new InMemoryProfileRepository()}
    >
      <TrackingProvider>
        <CirclesProvider>
          <CirclesScreen />
        </CirclesProvider>
      </TrackingProvider>
    </AuthProvider>
  );
}

describe('CirclesScreen', () => {
  it('renders header and card actions', async () => {
    await renderCirclesWithAuth();

    expect(screen.getByText('Cerchie')).toBeTruthy();
    expect(screen.getAllByText('Crea cerchia').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Unisciti con codice')).toBeTruthy();
  });

  it('creates a new circle and displays in list', async () => {
    await renderCirclesWithAuth();

    expect(await screen.findByText('Partner')).toBeTruthy();

    const nameInput = screen.getByPlaceholderText('Nome della cerchia');
    await fireEvent.changeText(nameInput, 'My Circle');

    const createButton = screen.getAllByText('Crea cerchia')[1];
    await fireEvent.press(createButton);

    expect(screen.getByText('Le tue cerchie')).toBeTruthy();
    expect(await screen.findByText('My Circle')).toBeTruthy();
  });

  it('enables sharing and shows privacy-safe preview without diary data', async () => {
    await renderCirclesWithAuth();

    expect(await screen.findByText('Partner')).toBeTruthy();

    const switchElements = screen.getAllByRole('switch');
    const masterSwitch = switchElements[0];
    await fireEvent(masterSwitch, 'valueChange', true);

    expect(await screen.findByText('Condivisione attiva')).toBeTruthy();
    expect(
      screen.getAllByText(/Anteprima: Nessun dato visibile/).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText('Diario, sintomi e flusso restano sempre esclusi.')
        .length
    ).toBeGreaterThanOrEqual(1);
  });
});