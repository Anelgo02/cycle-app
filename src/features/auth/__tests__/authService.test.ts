import type { SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/lib/supabase/database.types';
import {
  AuthDomainError,
  LocalDemoAuthService,
  SupabaseAuthService,
  validateCredentials,
} from '../authService';

describe('authService', () => {
  it('validates email and password strength', () => {
    expect(validateCredentials('  Elena@Example.com ', 'supersecret')).toEqual({
      email: 'elena@example.com',
      password: 'supersecret',
    });

    expect(() => validateCredentials('invalid-email', 'supersecret')).toThrow(
      AuthDomainError
    );
    expect(() => validateCredentials('elena@example.com', '1234')).toThrow(
      AuthDomainError
    );
  });

  it('supports local sign-up, sign-out, and sign-in notifications in offline mode', async () => {
    const service = new LocalDemoAuthService();
    const events: (string | null)[] = [];
    const unsubscribe = service.onAuthStateChange((user) => {
      events.push(user?.email ?? null);
    });

    expect(await service.getSessionUser()).toBeNull();

    const signup = await service.signUpWithEmail('maya@example.com', 'password123');
    expect(signup.requiresEmailConfirmation).toBe(false);
    expect(signup.user?.email).toBe('maya@example.com');

    await service.signOut();
    expect(await service.getSessionUser()).toBeNull();

    await expect(
      service.signInWithEmail('maya@example.com', 'wrongpass')
    ).rejects.toThrow(AuthDomainError);

    const signedIn = await service.signInWithEmail('maya@example.com', 'password123');
    expect(signedIn.email).toBe('maya@example.com');
    expect(events).toEqual(['maya@example.com', null, 'maya@example.com']);

    unsubscribe();
  });

  it('delegates auth operations to SupabaseClient and maps responses safely', async () => {
    const unsubscribe = jest.fn();
    type AuthChangeCb = (
      event: string,
      session: { user: { id: string; email?: string } } | null
    ) => void;
    const callbacks: AuthChangeCb[] = [];

    const mockClient = {
      auth: {
        getSession: jest.fn(async () => ({
          data: { session: { user: { id: 'sb-1', email: 'sb@example.com' } } },
          error: null,
        })),
        signInWithPassword: jest.fn(async () => ({
          data: { user: { id: 'sb-1', email: 'sb@example.com' } },
          error: null,
        })),
        signUp: jest.fn(async () => ({
          data: { user: { id: 'sb-2', email: 'new@example.com' }, session: null },
          error: null,
        })),
        signOut: jest.fn(async () => ({ error: null })),
        onAuthStateChange: jest.fn((cb: AuthChangeCb) => {
          callbacks.push(cb);
          return { data: { subscription: { unsubscribe } } };
        }),
      },
    } as unknown as SupabaseClient<Database>;

    const service = new SupabaseAuthService(mockClient);
    expect(await service.getSessionUser()).toEqual({
      id: 'sb-1',
      email: 'sb@example.com',
    });

    const signedIn = await service.signInWithEmail('SB@Example.com', 'password123');
    expect(signedIn).toEqual({ id: 'sb-1', email: 'sb@example.com' });

    const signedUp = await service.signUpWithEmail('new@example.com', 'password123');
    expect(signedUp).toEqual({
      user: { id: 'sb-2', email: 'new@example.com' },
      requiresEmailConfirmation: true,
    });

    const listener = jest.fn();
    const stop = service.onAuthStateChange(listener);
    callbacks[0]('SIGNED_IN', { user: { id: 'sb-1', email: 'sb@example.com' } });
    expect(listener).toHaveBeenCalledWith({ id: 'sb-1', email: 'sb@example.com' });
    stop();
    expect(unsubscribe).toHaveBeenCalledTimes(1);

    await service.signOut();
  });
});
