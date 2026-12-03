import { getSupabaseClient, getSupabaseEnvConfig, isSupabaseConfigured } from '../client';

describe('supabase client config', () => {
  const originalUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const originalKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  afterEach(() => {
    process.env.EXPO_PUBLIC_SUPABASE_URL = originalUrl;
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = originalKey;
  });

  it('returns null gracefully when env vars are missing', () => {
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

    expect(getSupabaseEnvConfig()).toBeNull();
    expect(isSupabaseConfigured()).toBe(false);
    expect(getSupabaseClient()).toBeNull();
  });

  it('reads trimmed env config when both public vars are set', () => {
    process.env.EXPO_PUBLIC_SUPABASE_URL = ' https://example.supabase.co ';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = ' public-anon-key ';

    expect(getSupabaseEnvConfig()).toEqual({
      url: 'https://example.supabase.co',
      anonKey: 'public-anon-key',
    });
    expect(isSupabaseConfigured()).toBe(true);
  });
});
