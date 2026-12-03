import type { SupabaseClient } from '@supabase/supabase-js';

import type { AuthSessionUser } from '@/domain/profile/types';
import type { Database } from '@/lib/supabase/database.types';

export class AuthDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthDomainError';
  }
}

export interface AuthService {
  readonly mode: 'supabase' | 'offline_demo';
  getSessionUser(): Promise<AuthSessionUser | null>;
  signInWithEmail(email: string, password: string): Promise<AuthSessionUser>;
  signUpWithEmail(email: string, password: string): Promise<{
    user: AuthSessionUser | null;
    requiresEmailConfirmation: boolean;
  }>;
  signOut(): Promise<void>;
  onAuthStateChange(listener: (user: AuthSessionUser | null) => void): () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export function validateCredentials(email: string, password: string): {
  email: string;
  password: string;
} {
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new AuthDomainError('Inserisci un indirizzo email valido.');
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthDomainError(
      `La password deve contenere almeno ${MIN_PASSWORD_LENGTH} caratteri.`
    );
  }
  return { email: normalizedEmail, password };
}

export class SupabaseAuthService implements AuthService {
  readonly mode = 'supabase' as const;

  constructor(private readonly client: SupabaseClient<Database>) {}

  async getSessionUser(): Promise<AuthSessionUser | null> {
    const { data, error } = await this.client.auth.getSession();
    if (error) {
      throw new AuthDomainError(error.message);
    }
    const user = data.session?.user;
    return user ? { id: user.id, email: user.email ?? null } : null;
  }

  async signInWithEmail(email: string, password: string): Promise<AuthSessionUser> {
    const valid = validateCredentials(email, password);
    const { data, error } = await this.client.auth.signInWithPassword({
      email: valid.email,
      password: valid.password,
    });
    if (error || !data.user) {
      throw new AuthDomainError(error?.message ?? 'Accesso non riuscito.');
    }
    return { id: data.user.id, email: data.user.email ?? valid.email };
  }

  async signUpWithEmail(email: string, password: string): Promise<{
    user: AuthSessionUser | null;
    requiresEmailConfirmation: boolean;
  }> {
    const valid = validateCredentials(email, password);
    const { data, error } = await this.client.auth.signUp({
      email: valid.email,
      password: valid.password,
    });
    if (error) {
      throw new AuthDomainError(error.message);
    }
    const user = data.user
      ? { id: data.user.id, email: data.user.email ?? valid.email }
      : null;

    return {
      user,
      requiresEmailConfirmation: Boolean(data.user && !data.session),
    };
  }

  async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) {
      throw new AuthDomainError(error.message);
    }
  }

  onAuthStateChange(listener: (user: AuthSessionUser | null) => void): () => void {
    const {
      data: { subscription },
    } = this.client.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      listener(user ? { id: user.id, email: user.email ?? null } : null);
    });
    return () => subscription.unsubscribe();
  }
}

/**
 * Offline/local development AuthService used when Supabase env vars are not configured.
 * Allows end-to-end verification of onboarding, privacy controls, and session flows.
 */
export class LocalDemoAuthService implements AuthService {
  readonly mode = 'offline_demo' as const;
  private currentUser: AuthSessionUser | null = null;
  private readonly accounts = new Map<string, { id: string; password: string }>();
  private readonly listeners = new Set<(user: AuthSessionUser | null) => void>();

  constructor(initialUser: AuthSessionUser | null = null) {
    this.currentUser = initialUser;
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.currentUser);
    }
  }

  async getSessionUser(): Promise<AuthSessionUser | null> {
    return this.currentUser;
  }

  async signInWithEmail(email: string, password: string): Promise<AuthSessionUser> {
    const valid = validateCredentials(email, password);
    const existing = this.accounts.get(valid.email);

    if (existing && existing.password !== valid.password) {
      throw new AuthDomainError('Credenziali non valide.');
    }

    if (!existing) {
      const id = `local-${valid.email.replace(/[^a-z0-9]/g, '-')}`;
      this.accounts.set(valid.email, { id, password: valid.password });
      this.currentUser = { id, email: valid.email };
    } else {
      this.currentUser = { id: existing.id, email: valid.email };
    }

    this.notify();
    return this.currentUser;
  }

  async signUpWithEmail(email: string, password: string): Promise<{
    user: AuthSessionUser | null;
    requiresEmailConfirmation: boolean;
  }> {
    const valid = validateCredentials(email, password);
    if (this.accounts.has(valid.email)) {
      throw new AuthDomainError('Esiste già un account locale con questa email.');
    }

    const id = `local-${valid.email.replace(/[^a-z0-9]/g, '-')}`;
    this.accounts.set(valid.email, { id, password: valid.password });
    this.currentUser = { id, email: valid.email };
    this.notify();

    return {
      user: this.currentUser,
      requiresEmailConfirmation: false,
    };
  }

  async signOut(): Promise<void> {
    this.currentUser = null;
    this.notify();
  }

  onAuthStateChange(listener: (user: AuthSessionUser | null) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}
