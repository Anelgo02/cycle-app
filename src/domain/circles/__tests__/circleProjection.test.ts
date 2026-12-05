import type { CycleSnapshot } from '@/domain/cycle/types';
import type { UserProfile } from '@/domain/profile/types';
import {
    generateInviteCode,
    projectCycleToCircle,
    validateCircleName,
} from '../circleProjection';
import type { CircleSharingPolicy } from '../types';

const baseProfile: UserProfile = {
  id: 'user-1',
  displayName: 'Maya',
  defaultCycleLength: 28,
  defaultPeriodLength: 5,
  defaultVisibility: 'circles_only',
  communityOptIn: false,
  healthDataConsentAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-01T10:00:00Z',
};

const baseSnapshot: CycleSnapshot = {
  phase: 'follicular',
  dayInCycle: 8,
  cycleLength: 28,
  daysUntilNextPeriod: 20,
  isPredicted: false,
  confidence: 'high',
};

const fullPolicy: CircleSharingPolicy = {
  circleId: 'circle-1',
  enabled: true,
  sharePhase: true,
  shareCycleDay: true,
  shareSupportEnergy: true,
};

describe('circleProjection', () => {
  it('oscura completamente la proiezione se defaultVisibility è private', () => {
    const result = projectCycleToCircle({
      profile: { ...baseProfile, defaultVisibility: 'private' },
      snapshot: baseSnapshot,
      policy: fullPolicy,
    });

    expect(result).toEqual({
      circleId: 'circle-1',
      ownerDisplayName: 'Maya',
      isVisible: false,
      phaseLabelIt: null,
      dayInCycle: null,
      cycleLength: null,
      energyProfileIt: null,
      supportHintIt: null,
    });
  });

  it('oscura completamente la proiezione se policy.enabled è false', () => {
    const result = projectCycleToCircle({
      profile: baseProfile,
      snapshot: baseSnapshot,
      policy: { ...fullPolicy, enabled: false },
    });

    expect(result.isVisible).toBe(false);
    expect(result.phaseLabelIt).toBeNull();
    expect(result.dayInCycle).toBeNull();
    expect(result.energyProfileIt).toBeNull();
  });

  it('espone solo i campi abilitati dai flag granulari e non espone mai dati sensibili del diario', () => {
    const result = projectCycleToCircle({
      profile: baseProfile,
      snapshot: baseSnapshot,
      policy: {
        circleId: 'circle-1',
        enabled: true,
        sharePhase: true,
        shareCycleDay: false,
        shareSupportEnergy: false,
      },
    });

    expect(result.isVisible).toBe(true);
    expect(result.phaseLabelIt).toBeTruthy();
    expect(result.dayInCycle).toBeNull();
    expect(result.cycleLength).toBeNull();
    expect(result.energyProfileIt).toBeNull();
    expect(result.supportHintIt).toBeNull();
    expect(Object.keys(result)).not.toEqual(
      expect.arrayContaining(['notes', 'symptoms', 'mood', 'flowIntensity', 'startDate'])
    );
  });

  it('genera codici invito validi e valida i nomi delle cerchie', () => {
    expect(generateInviteCode('Casa')).toMatch(/^CASA-\d{3}$/);
    expect(validateCircleName('A').valid).toBe(false);
    expect(validateCircleName('Partner').valid).toBe(true);
  });
});