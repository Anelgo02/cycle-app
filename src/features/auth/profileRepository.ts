import type { SupabaseClient } from '@supabase/supabase-js';

import {
  createDefaultProfile,
  validateOnboardingInput,
  validateProfileUpdate,
} from '@/domain/profile/profileValidation';
import type {
  OnboardingInput,
  ProfileUpdateInput,
  UserProfile,
} from '@/domain/profile/types';
import type { Database } from '@/lib/supabase/database.types';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];

export class ProfileRepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProfileRepositoryError';
  }
}

export interface ProfileRepository {
  getOrCreateProfile(userId: string): Promise<UserProfile>;
  completeOnboarding(userId: string, input: OnboardingInput): Promise<UserProfile>;
  updateProfile(userId: string, patch: ProfileUpdateInput): Promise<UserProfile>;
  resetPrivacyToPrivate(userId: string): Promise<UserProfile>;
}

export function mapProfileRowToDomain(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    defaultCycleLength: row.default_cycle_length,
    defaultPeriodLength: row.default_period_length,
    defaultVisibility: row.default_visibility,
    communityOptIn: row.community_opt_in,
    privacyPolicyVersion: row.privacy_policy_version,
    healthDataConsentAt: row.health_data_consent_at,
    onboardingCompletedAt: row.onboarding_completed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SupabaseProfileRepository implements ProfileRepository {
  constructor(private readonly client: SupabaseClient<Database>) {}

  async getOrCreateProfile(userId: string): Promise<UserProfile> {
    const { data: existing, error: selectError } = await this.client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (selectError) {
      throw new ProfileRepositoryError(selectError.message);
    }

    if (existing) {
      return mapProfileRowToDomain(existing);
    }

    // Privacy-by-default enforced on insert (private + community_opt_in false)
    const { data: created, error: insertError } = await this.client
      .from('profiles')
      .insert({
        id: userId,
        default_visibility: 'private',
        community_opt_in: false,
      })
      .select('*')
      .single();

    if (insertError || !created) {
      throw new ProfileRepositoryError(
        insertError?.message ?? 'Impossibile inizializzare il profilo.'
      );
    }

    return mapProfileRowToDomain(created);
  }

  async completeOnboarding(userId: string, input: OnboardingInput): Promise<UserProfile> {
    const validated = validateOnboardingInput(input);
    const nowIso = new Date().toISOString();

    await this.getOrCreateProfile(userId);

    const { data, error } = await this.client
      .from('profiles')
      .update({
        display_name: validated.displayName,
        default_cycle_length: validated.defaultCycleLength,
        default_period_length: validated.defaultPeriodLength,
        default_visibility: validated.defaultVisibility,
        community_opt_in: validated.communityOptIn,
        privacy_policy_version: validated.privacyPolicyVersion,
        health_data_consent_at: nowIso,
        onboarding_completed_at: nowIso,
      })
      .eq('id', userId)
      .select('*')
      .single();

    if (error || !data) {
      throw new ProfileRepositoryError(
        error?.message ?? 'Salvataggio onboarding non riuscito.'
      );
    }

    return mapProfileRowToDomain(data);
  }

  async updateProfile(userId: string, patch: ProfileUpdateInput): Promise<UserProfile> {
    const current = await this.getOrCreateProfile(userId);
    const validated = validateProfileUpdate(current, patch);

    const { data, error } = await this.client
      .from('profiles')
      .update({
        display_name: validated.displayName,
        default_cycle_length: validated.defaultCycleLength,
        default_period_length: validated.defaultPeriodLength,
        default_visibility: validated.defaultVisibility,
        community_opt_in: validated.communityOptIn,
      })
      .eq('id', userId)
      .select('*')
      .single();

    if (error || !data) {
      throw new ProfileRepositoryError(
        error?.message ?? 'Aggiornamento profilo non riuscito.'
      );
    }

    return mapProfileRowToDomain(data);
  }

  async resetPrivacyToPrivate(userId: string): Promise<UserProfile> {
    const { data, error } = await this.client.rpc('reset_my_privacy_to_private');
    if (!error && data) {
      return mapProfileRowToDomain(data);
    }

    return this.updateProfile(userId, {
      defaultVisibility: 'private',
      communityOptIn: false,
    });
  }
}

export class InMemoryProfileRepository implements ProfileRepository {
  private readonly store = new Map<string, UserProfile>();

  constructor(
    initialProfiles: UserProfile[] = [],
    private readonly nowProvider: () => string = () => new Date().toISOString()
  ) {
    for (const profile of initialProfiles) {
      this.store.set(profile.id, { ...profile });
    }
  }

  async getOrCreateProfile(userId: string): Promise<UserProfile> {
    const existing = this.store.get(userId);
    if (existing) {
      return { ...existing };
    }
    const created = createDefaultProfile(userId, this.nowProvider());
    this.store.set(userId, created);
    return { ...created };
  }

  async completeOnboarding(userId: string, input: OnboardingInput): Promise<UserProfile> {
    const validated = validateOnboardingInput(input);
    const current = await this.getOrCreateProfile(userId);
    const nowIso = this.nowProvider();

    const updated: UserProfile = {
      ...current,
      displayName: validated.displayName,
      defaultCycleLength: validated.defaultCycleLength,
      defaultPeriodLength: validated.defaultPeriodLength,
      defaultVisibility: validated.defaultVisibility,
      communityOptIn: validated.communityOptIn,
      privacyPolicyVersion: validated.privacyPolicyVersion,
      healthDataConsentAt: current.healthDataConsentAt ?? nowIso,
      onboardingCompletedAt: nowIso,
      updatedAt: nowIso,
    };

    this.store.set(userId, updated);
    return { ...updated };
  }

  async updateProfile(userId: string, patch: ProfileUpdateInput): Promise<UserProfile> {
    const current = await this.getOrCreateProfile(userId);
    const validated = validateProfileUpdate(current, patch);
    const updated: UserProfile = {
      ...current,
      ...validated,
      updatedAt: this.nowProvider(),
    };

    this.store.set(userId, updated);
    return { ...updated };
  }

  async resetPrivacyToPrivate(userId: string): Promise<UserProfile> {
    return this.updateProfile(userId, {
      defaultVisibility: 'private',
      communityOptIn: false,
    });
  }
}
