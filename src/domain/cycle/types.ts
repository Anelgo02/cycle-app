export type CyclePhase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';

export type SharingVisibility = 'private' | 'circles_only';

export type SupportMood =
  | 'low_energy'
  | 'need_empathy'
  | 'calm'
  | 'energized';

export interface CycleConfigInput {
  /** ISO calendar date (YYYY-MM-DD) of the most recent period start */
  lastPeriodStartDate: string;
  /** Total cycle length in days (valid range: 20-45, default 28) */
  cycleLength?: number;
  /** Bleeding duration in days (valid range: 2-10, default 5) */
  periodLength?: number;
}

export interface CycleSnapshot {
  dayInCycle: number;
  cycleNumber?: number;
  isPredicted: boolean;
  phase: CyclePhase;
  cycleLength: number;
  periodLength?: number;
  daysUntilNextPeriod: number;
  nextPeriodStartDate?: string;
  phaseProgress?: number;
  confidence?: 'high' | 'medium' | 'low';
}


export interface PhaseMetadata {
  phase: CyclePhase;
  labelIt: string;
  shortLabelIt: string;
  energyProfileIt: string;
  goalGuidanceIt: string;
  empathicPromptIt: string;
  accentHex: string;
  softBgHex: string;
}

export interface CircleCycleProjection {
  phase: CyclePhase;
  supportMood: SupportMood | null;
}
