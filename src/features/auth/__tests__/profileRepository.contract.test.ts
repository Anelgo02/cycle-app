import type { SupabaseClient } from '@supabase/supabase-js';

import { ProfileDomainError } from '@/domain/profile/profileValidation';
import type { Database } from '@/lib/supabase/database.types';
import {
  InMemoryProfileRepository,
  SupabaseProfileRepository,
  type ProfileRepository,
} from '../profileRepository';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

interface MockQueryBuilder {
  select: () => MockQueryBuilder;
  eq: (column: string, value: string) => MockQueryBuilder;
  insert: (payload: ProfileInsert) => MockQueryBuilder;
  update: (payload: ProfileUpdate) => MockQueryBuilder;
  maybeSingle: () => Promise<{ data: ProfileRow | null; error: { message: string } | null }>;
  single: () => Promise<{ data: ProfileRow | null; error: { message: string } | null }>;
}

function createMockSupabaseClient(initialRows: ProfileRow[] = []) {
  const rows = new Map<string, ProfileRow>();
  for (const row of initialRows) {
    rows.set(row.id, { ...row });
  }

  const client = {
    from: jest.fn((table: string) => {
      expect(table).toBe('profiles');
      let filterId: string | null = null;
      let pendingInsert: ProfileInsert | null = null;
      let pendingUpdate: ProfileUpdate | null = null;

      const builder: MockQueryBuilder = {
        select: jest.fn(() => builder),
        eq: jest.fn((column: string, value: string) => {
          expect(column).toBe('id');
          filterId = value;
          return builder;
        }),
        insert: jest.fn((payload: ProfileInsert) => {
          pendingInsert = payload;
          return builder;
        }),
        update: jest.fn((payload: ProfileUpdate) => {
          pendingUpdate = payload;
          return builder;
        }),
        maybeSingle: jest.fn(async () => {
          const row = filterId ? rows.get(filterId) ?? null : null;
          return { data: row ? { ...row } : null, error: null };
        }),
        single: jest.fn(async () => {
          const now = '2026-12-03T19:00:00.000Z';
          if (pendingInsert) {
            const created: ProfileRow = {
              id: pendingInsert.id,
              display_name: pendingInsert.display_name ?? '',
              default_cycle_length: pendingInsert.default_cycle_length ?? 28,
              default_period_length: pendingInsert.default_period_length ?? 5,
              default_visibility: pendingInsert.default_visibility ?? 'private',
              community_opt_in: pendingInsert.community_opt_in ?? false,
              privacy_policy_version: pendingInsert.privacy_policy_version ?? 'v1',
              health_data_consent_at: pendingInsert.health_data_consent_at ?? null,
              onboarding_completed_at: pendingInsert.onboarding_completed_at ?? null,
              created_at: now,
              updated_at: now,
            };
            rows.set(created.id, created);
            return { data: { ...created }, error: null };
          }

          if (pendingUpdate && filterId) {
            const existing = rows.get(filterId);
            if (!existing) {
              return { data: null, error: { message: 'Row not found' } };
            }
            const updated: ProfileRow = {
              ...existing,
              ...pendingUpdate,
              updated_at: now,
            };
            rows.set(filterId, updated);
            return { data: { ...updated }, error: null };
          }

          return { data: null, error: { message: 'Unsupported operation' } };
        }),
      };

      return builder;
    }),
    rpc: jest.fn(async (fnName: string) => {
      if (fnName === 'reset_my_privacy_to_private') {
        const first = Array.from(rows.values())[0];
        if (!first) {
          return { data: null, error: { message: 'Not found' } };
        }
        const updated: ProfileRow = {
          ...first,
          default_visibility: 'private',
          community_opt_in: false,
          updated_at: '2026-12-03T19:05:00.000Z',
        };
        rows.set(updated.id, updated);
        return { data: { ...updated }, error: null };
      }
      return { data: null, error: { message: 'Unknown RPC' } };
    }),
  };

  return client as unknown as SupabaseClient<Database>;
}

function runProfileRepositoryContractTests(
  name: string,
  createRepo: () => ProfileRepository
) {
  describe(`ProfileRepository contract (${name})`, () => {
    it('provisions a new profile with privacy-by-default flags', async () => {
      const repo = createRepo();
      const profile = await repo.getOrCreateProfile('user-1');

      expect(profile.id).toBe('user-1');
      expect(profile.defaultVisibility).toBe('private');
      expect(profile.communityOptIn).toBe(false);
      expect(profile.onboardingCompletedAt).toBeNull();
    });

    it('rejects onboarding without explicit health data consent', async () => {
      const repo = createRepo();
      await expect(
        repo.completeOnboarding('user-1', {
          displayName: 'Chiara',
          defaultCycleLength: 28,
          defaultPeriodLength: 5,
          healthDataAccepted: false,
        })
      ).rejects.toThrow(ProfileDomainError);
    });

    it('completes onboarding, updates privacy preferences, and resets atomically to private', async () => {
      const repo = createRepo();
      const onboarded = await repo.completeOnboarding('user-1', {
        displayName: 'Chiara',
        defaultCycleLength: 30,
        defaultPeriodLength: 5,
        healthDataAccepted: true,
      });

      expect(onboarded.displayName).toBe('Chiara');
      expect(onboarded.defaultVisibility).toBe('private');
      expect(onboarded.communityOptIn).toBe(false);
      expect(onboarded.healthDataConsentAt).toBeTruthy();
      expect(onboarded.onboardingCompletedAt).toBeTruthy();

      const optedIn = await repo.updateProfile('user-1', {
        defaultVisibility: 'circles_only',
        communityOptIn: true,
      });
      expect(optedIn.defaultVisibility).toBe('circles_only');
      expect(optedIn.communityOptIn).toBe(true);

      const reset = await repo.resetPrivacyToPrivate('user-1');
      expect(reset.defaultVisibility).toBe('private');
      expect(reset.communityOptIn).toBe(false);
    });
  });
}

runProfileRepositoryContractTests(
  'InMemoryProfileRepository',
  () => new InMemoryProfileRepository([], () => '2026-12-03T19:00:00.000Z')
);

runProfileRepositoryContractTests(
  'SupabaseProfileRepository (mocked client)',
  () => new SupabaseProfileRepository(createMockSupabaseClient())
);
