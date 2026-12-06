import { fireEvent, render, screen } from '@testing-library/react-native';

import { AuthProvider } from '@/features/auth/AuthContext';
import { LocalDemoAuthService } from '@/features/auth/authService';
import { InMemoryProfileRepository } from '@/features/auth/profileRepository';
import { GoalsProvider } from '@/features/goals/GoalsContext';
import { TrackingProvider } from '@/features/tracking/TrackingContext';
import ProfileScreen from '../profile';

function createAuthenticatedDemoAuthService() {
  const demoUser = { id: 'user-demo-1', email: 'maya@example.com' };
  return new LocalDemoAuthService(demoUser);
}

async function renderProfileWithAuth(authenticated = true) {
  const authService = authenticated ? createAuthenticatedDemoAuthService() : new LocalDemoAuthService();
  if (authenticated && !authService.getSessionUser) { /* no-op */ }
return render(
  <AuthProvider authService={authService} profileRepository={new InMemoryProfileRepository()}>
    <GoalsProvider>
      <TrackingProvider>
        <ProfileScreen />
      </TrackingProvider>
    </GoalsProvider>
  </AuthProvider>,
);
}

describe('ProfileScreen', () => {
  it('shows sign‑up form when signed out', async () => {
    await renderProfileWithAuth(false);
    expect(screen.getByText(/Crea il tuo spazio privato/i)).toBeTruthy();
  });

  it('renders privacy banner after authentication', async () => {
    await renderProfileWithAuth(true);
    expect(screen.getByText(/Privacy-first · Controllo completo dei tuoi dati/i)).toBeTruthy();
    expect(screen.queryByText('Profilo')).not.toBeNull();
  });
});
