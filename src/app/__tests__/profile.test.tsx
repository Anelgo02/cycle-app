import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { AuthProvider } from '@/features/auth/AuthContext';
import { LocalDemoAuthService } from '@/features/auth/authService';
import { InMemoryProfileRepository } from '@/features/auth/profileRepository';
import ProfileScreen from '../profile';

describe('ProfileScreen (Slice 1 end-to-end flow)', () => {
  it('guides sign up -> consent-gated onboarding -> privacy controls -> one-tap reset -> sign out', async () => {
    const authService = new LocalDemoAuthService();
    const profileRepository = new InMemoryProfileRepository(
      [],
      () => '2026-12-03T19:55:00.000Z'
    );

    await render(
      <AuthProvider authService={authService} profileRepository={profileRepository}>
        <ProfileScreen />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-form')).toBeTruthy();
    });

    await fireEvent.changeText(screen.getByTestId('auth-email-input'), 'maya@example.com');
    await fireEvent.changeText(screen.getByTestId('auth-password-input'), 'password123');
    await fireEvent.press(screen.getByTestId('auth-submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('privacy-onboarding-form')).toBeTruthy();
    });

    // Cannot complete onboarding without explicit health data consent
    await fireEvent.changeText(screen.getByTestId('onboarding-name-input'), 'Maya');
    await fireEvent.changeText(screen.getByTestId('onboarding-cycle-length-input'), '30');
    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('onboarding-error-text')).toHaveTextContent(
        'Serve il tuo consenso esplicito per salvare i dati personali sul ciclo.'
      );
    });

    // Accept consent and complete onboarding
    await fireEvent(screen.getByTestId('onboarding-consent-switch'), 'valueChange', true);
    await fireEvent.press(screen.getByTestId('onboarding-submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('privacy-profile-card')).toBeTruthy();
    });

    expect(screen.getByText('Maya')).toBeTruthy();
    expect(screen.getByText('Tutto Privato')).toBeTruthy();
    expect(screen.getByTestId('privacy-circles-switch').props.value).toBe(false);
    expect(screen.getByTestId('privacy-community-switch').props.value).toBe(false);

    // Explicit opt-in to circles and community
    await fireEvent(screen.getByTestId('privacy-circles-switch'), 'valueChange', true);
    await waitFor(() => {
      expect(screen.getByText('Opt-in attivo')).toBeTruthy();
    });

    await fireEvent(screen.getByTestId('privacy-community-switch'), 'valueChange', true);
    await waitFor(() => {
      expect(screen.getByTestId('privacy-community-switch').props.value).toBe(true);
    });

    // One-tap atomic privacy reset
    await fireEvent.press(screen.getByTestId('reset-all-private-button'));
    await waitFor(() => {
      expect(screen.getByText('Tutto Privato')).toBeTruthy();
    });
    expect(screen.getByTestId('privacy-circles-switch').props.value).toBe(false);
    expect(screen.getByTestId('privacy-community-switch').props.value).toBe(false);
    expect(screen.getByTestId('profile-info-text')).toHaveTextContent(
      'Tutte le condivisioni sono state riportate a Privato.'
    );

    // Sign out
    await fireEvent.press(screen.getByTestId('profile-signout-button'));
    await waitFor(() => {
      expect(screen.getByTestId('auth-form')).toBeTruthy();
    });
  });
});
