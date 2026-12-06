import type { SharingVisibility } from '@/domain/cycle/types';

export const PRIVACY_POLICY_VERSION = 'v1';
export const MAX_DISPLAY_NAME_LENGTH = 40;

export interface AuthSessionUser {
  id: string;
  email: string | null;
}

export interface UserProfile {
  id: string;
  displayName: string;
  defaultCycleLength: number;
  defaultPeriodLength: number;
  defaultVisibility: SharingVisibility;
  communityOptIn: boolean;
  privacyPolicyVersion?: string;
  healthDataConsentAt?: string | null;
  onboardingCompletedAt?: string | null;
  createdAt?: string;
  updatedAt: string;
}

export interface OnboardingInput {
  displayName: string;
  defaultCycleLength: number;
  defaultPeriodLength: number;
  healthDataAccepted: boolean;
  defaultVisibility?: SharingVisibility;
  communityOptIn?: boolean;
}

export interface ProfileUpdateInput {
  displayName?: string;
  defaultCycleLength?: number;
  defaultPeriodLength?: number;
  defaultVisibility?: SharingVisibility;
  communityOptIn?: boolean;
}
