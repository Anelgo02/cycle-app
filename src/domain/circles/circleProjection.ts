import { getPhaseMetadata } from '@/domain/cycle/phaseMetadata';
import type { CycleSnapshot } from '@/domain/cycle/types';
import type { UserProfile } from '@/domain/profile/types';
import type {
    CircleProjectedStatus,
    CircleSharingPolicy,
} from './types';

export function generateInviteCode(prefix = 'CERC'): string {
  const cleanPrefix = prefix
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4)
    .padEnd(4, 'X');
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `${cleanPrefix}-${randomDigits}`;
}

export function validateCircleName(name: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return {
      valid: false,
      error: 'Il nome della cerchia deve contenere almeno 2 caratteri.',
    };
  }
  if (trimmed.length > 40) {
    return {
      valid: false,
      error: 'Il nome della cerchia non può superare i 40 caratteri.',
    };
  }
  return { valid: true };
}

export function projectCycleToCircle(params: {
  profile: UserProfile;
  snapshot: CycleSnapshot;
  policy: CircleSharingPolicy;
}): CircleProjectedStatus {
  const { profile, snapshot, policy } = params;
  const ownerDisplayName = profile.displayName?.trim() || 'Membro';

  const canProject =
    profile.defaultVisibility === 'circles_only' && policy.enabled;

  if (!canProject) {
    return {
      circleId: policy.circleId,
      ownerDisplayName,
      isVisible: false,
      phaseLabelIt: null,
      dayInCycle: null,
      cycleLength: null,
      energyProfileIt: null,
      supportHintIt: null,
    };
  }

  const meta = getPhaseMetadata(snapshot.phase);

  return {
    circleId: policy.circleId,
    ownerDisplayName,
    isVisible: true,
    phaseLabelIt: policy.sharePhase ? meta.labelIt : null,
    dayInCycle: policy.shareCycleDay ? snapshot.dayInCycle : null,
    cycleLength: policy.shareCycleDay ? snapshot.cycleLength : null,
    energyProfileIt: policy.shareSupportEnergy ? meta.energyProfileIt : null,
    supportHintIt: policy.shareSupportEnergy ? meta.goalGuidanceIt : null,
  };
}