import {
  DEFAULT_CYCLE_LENGTH,
  DEFAULT_PERIOD_LENGTH,
  validateCycleLength,
  validatePeriodLength,
} from '@/domain/cycle/cycleEngine';
import {
  MAX_DISPLAY_NAME_LENGTH,
  PRIVACY_POLICY_VERSION,
  type OnboardingInput,
  type ProfileUpdateInput,
  type UserProfile,
} from './types';

export class ProfileDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProfileDomainError';
  }
}

export function sanitizeDisplayName(rawName: string): string {
  // Strip ASCII control characters and collapse surrounding whitespace
  const cleaned = rawName.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (cleaned.length > MAX_DISPLAY_NAME_LENGTH) {
    throw new ProfileDomainError(
      `Il nome visualizzato può avere al massimo ${MAX_DISPLAY_NAME_LENGTH} caratteri.`
    );
  }
  return cleaned;
}

export function createDefaultProfile(
  userId: string,
  nowIso: string = new Date().toISOString()
): UserProfile {
  if (!userId.trim()) {
    throw new ProfileDomainError('ID utente obbligatorio per creare il profilo.');
  }

  return {
    id: userId,
    displayName: '',
    defaultCycleLength: DEFAULT_CYCLE_LENGTH,
    defaultPeriodLength: DEFAULT_PERIOD_LENGTH,
    defaultVisibility: 'private',
    communityOptIn: false,
    privacyPolicyVersion: PRIVACY_POLICY_VERSION,
    healthDataConsentAt: null,
    onboardingCompletedAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function isOnboardingComplete(profile: UserProfile | null): boolean {
  return Boolean(profile?.onboardingCompletedAt && profile?.healthDataConsentAt);
}

export function validateOnboardingInput(input: OnboardingInput): {
  displayName: string;
  defaultCycleLength: number;
  defaultPeriodLength: number;
  defaultVisibility: 'private' | 'circles_only';
  communityOptIn: boolean;
  privacyPolicyVersion: string;
} {
  if (!input.healthDataAccepted) {
    throw new ProfileDomainError(
      'Serve il tuo consenso esplicito per salvare i dati personali sul ciclo.'
    );
  }

  const displayName = sanitizeDisplayName(input.displayName);
  const defaultCycleLength = validateCycleLength(input.defaultCycleLength);
  const defaultPeriodLength = validatePeriodLength(
    input.defaultPeriodLength,
    defaultCycleLength
  );

  return {
    displayName,
    defaultCycleLength,
    defaultPeriodLength,
    defaultVisibility: input.defaultVisibility ?? 'private',
    communityOptIn: input.communityOptIn ?? false,
    privacyPolicyVersion: PRIVACY_POLICY_VERSION,
  };
}

export function validateProfileUpdate(
  current: UserProfile,
  patch: ProfileUpdateInput
): {
  displayName: string;
  defaultCycleLength: number;
  defaultPeriodLength: number;
  defaultVisibility: 'private' | 'circles_only';
  communityOptIn: boolean;
} {
  const displayName =
    patch.displayName !== undefined
      ? sanitizeDisplayName(patch.displayName)
      : current.displayName;

  const defaultCycleLength = validateCycleLength(
    patch.defaultCycleLength ?? current.defaultCycleLength
  );
  const defaultPeriodLength = validatePeriodLength(
    patch.defaultPeriodLength ?? current.defaultPeriodLength,
    defaultCycleLength
  );

  return {
    displayName,
    defaultCycleLength,
    defaultPeriodLength,
    defaultVisibility: patch.defaultVisibility ?? current.defaultVisibility,
    communityOptIn: patch.communityOptIn ?? current.communityOptIn,
  };
}
