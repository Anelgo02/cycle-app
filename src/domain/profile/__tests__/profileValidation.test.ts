import { CycleDomainError } from '@/domain/cycle/cycleEngine';
import {
  ProfileDomainError,
  createDefaultProfile,
  isOnboardingComplete,
  sanitizeDisplayName,
  validateOnboardingInput,
  validateProfileUpdate,
} from '../profileValidation';

describe('profileValidation', () => {
  it('creates profiles with strict privacy-by-default settings', () => {
    const profile = createDefaultProfile('user-123', '2026-12-03T18:00:00.000Z');

    expect(profile).toMatchObject({
      id: 'user-123',
      displayName: '',
      defaultCycleLength: 28,
      defaultPeriodLength: 5,
      defaultVisibility: 'private',
      communityOptIn: false,
      healthDataConsentAt: null,
      onboardingCompletedAt: null,
    });
    expect(isOnboardingComplete(profile)).toBe(false);
  });

  it('sanitizes control characters and rejects overly long display names', () => {
    expect(sanitizeDisplayName('  Elena \u0007 ')).toBe('Elena');
    expect(() => sanitizeDisplayName('a'.repeat(41))).toThrow(ProfileDomainError);
  });

  it('requires explicit health data consent to complete onboarding', () => {
    expect(() =>
      validateOnboardingInput({
        displayName: 'Giulia',
        defaultCycleLength: 28,
        defaultPeriodLength: 5,
        healthDataAccepted: false,
      })
    ).toThrow(ProfileDomainError);
  });

  it('enforces private-by-default visibility and community opt-out if omitted in onboarding', () => {
    const validated = validateOnboardingInput({
      displayName: '  Giulia  ',
      defaultCycleLength: 30,
      defaultPeriodLength: 6,
      healthDataAccepted: true,
    });

    expect(validated).toEqual({
      displayName: 'Giulia',
      defaultCycleLength: 30,
      defaultPeriodLength: 6,
      defaultVisibility: 'private',
      communityOptIn: false,
      privacyPolicyVersion: 'v1',
    });
  });

  it('validates cycle and period bounds coherently during updates', () => {
    const base = createDefaultProfile('user-123');
    expect(() =>
      validateProfileUpdate(base, {
        defaultCycleLength: 19,
      })
    ).toThrow(CycleDomainError);

    expect(() =>
      validateProfileUpdate(base, {
        defaultPeriodLength: 11,
      })
    ).toThrow(CycleDomainError);

    const updated = validateProfileUpdate(base, {
      displayName: 'Sara',
      defaultVisibility: 'circles_only',
    });
    expect(updated.displayName).toBe('Sara');
    expect(updated.defaultVisibility).toBe('circles_only');
    expect(updated.communityOptIn).toBe(false);
  });
});
