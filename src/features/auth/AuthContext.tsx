import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { isOnboardingComplete } from '@/domain/profile/profileValidation';
import type {
  AuthSessionUser,
  OnboardingInput,
  ProfileUpdateInput,
  UserProfile,
} from '@/domain/profile/types';
import { getSupabaseClient } from '@/lib/supabase/client';
import {
  LocalDemoAuthService,
  SupabaseAuthService,
  type AuthService,
} from './authService';
import {
  InMemoryProfileRepository,
  SupabaseProfileRepository,
  type ProfileRepository,
} from './profileRepository';

export type AuthStatus =
  | 'loading'
  | 'signed_out'
  | 'onboarding_required'
  | 'authenticated';

export interface AuthContextValue {
  status: AuthStatus;
  mode: 'supabase' | 'offline_demo';
  user: AuthSessionUser | null;
  profile: UserProfile | null;
  busy: boolean;
  errorMessage: string | null;
  infoMessage: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  completeOnboarding: (input: OnboardingInput) => Promise<void>;
  updateProfile: (patch: ProfileUpdateInput) => Promise<void>;
  resetAllToPrivate: () => Promise<void>;
  clearMessages: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: React.ReactNode;
  authService?: AuthService;
  profileRepository?: ProfileRepository;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function createDefaultAuthService(): AuthService {
  const client = getSupabaseClient();
  return client ? new SupabaseAuthService(client) : new LocalDemoAuthService();
}

function createDefaultProfileRepository(): ProfileRepository {
  const client = getSupabaseClient();
  return client ? new SupabaseProfileRepository(client) : new InMemoryProfileRepository();
}

export function AuthProvider({
  children,
  authService: injectedAuthService,
  profileRepository: injectedProfileRepo,
}: AuthProviderProps) {
  const authService = useMemo(
    () => injectedAuthService ?? createDefaultAuthService(),
    [injectedAuthService]
  );
  const profileRepository = useMemo(
    () => injectedProfileRepo ?? createDefaultProfileRepository(),
    [injectedProfileRepo]
  );

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const loadProfileForUser = useCallback(
    async (sessionUser: AuthSessionUser | null) => {
      if (!sessionUser) {
        setProfile(null);
        return;
      }

      const loaded = await profileRepository.getOrCreateProfile(sessionUser.id);
      setProfile(loaded);
    },
    [profileRepository]
  );

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const sessionUser = await authService.getSessionUser();
        if (!active) return;
        setUser(sessionUser);
        await loadProfileForUser(sessionUser);
      } catch (error) {
        if (!active) return;
        setErrorMessage(getErrorMessage(error, 'Errore caricamento sessione.'));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void bootstrap();

    const unsubscribe = authService.onAuthStateChange((nextUser) => {
      if (!active) return;
      setUser(nextUser);
      void loadProfileForUser(nextUser).catch((error) => {
        if (active) {
          setErrorMessage(getErrorMessage(error, 'Errore sincronizzazione profilo.'));
        }
      });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [authService, loadProfileForUser]);

  const clearMessages = useCallback(() => {
    setErrorMessage(null);
    setInfoMessage(null);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      setBusy(true);
      setErrorMessage(null);
      setInfoMessage(null);
      try {
        const nextUser = await authService.signInWithEmail(email, password);
        setUser(nextUser);
        await loadProfileForUser(nextUser);
      } catch (error) {
        setErrorMessage(getErrorMessage(error, 'Accesso non riuscito.'));
      } finally {
        setBusy(false);
      }
    },
    [authService, loadProfileForUser]
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      setBusy(true);
      setErrorMessage(null);
      setInfoMessage(null);
      try {
        const result = await authService.signUpWithEmail(email, password);
        if (result.requiresEmailConfirmation) {
          setInfoMessage(
            'Controlla la tua email per confermare l’account prima di accedere.'
          );
          return;
        }
        if (result.user) {
          setUser(result.user);
          await loadProfileForUser(result.user);
        }
      } catch (error) {
        setErrorMessage(getErrorMessage(error, 'Registrazione non riuscita.'));
      } finally {
        setBusy(false);
      }
    },
    [authService, loadProfileForUser]
  );

  const signOut = useCallback(async () => {
    setBusy(true);
    setErrorMessage(null);
    setInfoMessage(null);
    try {
      await authService.signOut();
      setUser(null);
      setProfile(null);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Uscita non riuscita.'));
    } finally {
      setBusy(false);
    }
  }, [authService]);

  const completeOnboarding = useCallback(
    async (input: OnboardingInput) => {
      if (!user) return;
      setBusy(true);
      setErrorMessage(null);
      setInfoMessage(null);
      try {
        const updated = await profileRepository.completeOnboarding(user.id, input);
        setProfile(updated);
      } catch (error) {
        setErrorMessage(getErrorMessage(error, 'Onboarding non riuscito.'));
      } finally {
        setBusy(false);
      }
    },
    [profileRepository, user]
  );

  const updateProfile = useCallback(
    async (patch: ProfileUpdateInput) => {
      if (!user) return;
      setBusy(true);
      setErrorMessage(null);
      setInfoMessage(null);
      try {
        const updated = await profileRepository.updateProfile(user.id, patch);
        setProfile(updated);
      } catch (error) {
        setErrorMessage(getErrorMessage(error, 'Aggiornamento privacy non riuscito.'));
      } finally {
        setBusy(false);
      }
    },
    [profileRepository, user]
  );

  const resetAllToPrivate = useCallback(async () => {
    if (!user) return;
    setBusy(true);
    setErrorMessage(null);
    setInfoMessage(null);
    try {
      const updated = await profileRepository.resetPrivacyToPrivate(user.id);
      setProfile(updated);
      setInfoMessage('Tutte le condivisioni sono state riportate a Privato.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Reset privacy non riuscito.'));
    } finally {
      setBusy(false);
    }
  }, [profileRepository, user]);

  const status: AuthStatus = useMemo(() => {
    if (loading) return 'loading';
    if (!user) return 'signed_out';
    if (!isOnboardingComplete(profile)) return 'onboarding_required';
    return 'authenticated';
  }, [loading, profile, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      mode: authService.mode,
      user,
      profile,
      busy,
      errorMessage,
      infoMessage,
      signIn,
      signUp,
      signOut,
      completeOnboarding,
      updateProfile,
      resetAllToPrivate,
      clearMessages,
    }),
    [
      authService.mode,
      busy,
      clearMessages,
      completeOnboarding,
      errorMessage,
      infoMessage,
      profile,
      resetAllToPrivate,
      signIn,
      signOut,
      signUp,
      status,
      updateProfile,
      user,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
