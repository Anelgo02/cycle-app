import type { CyclePhase } from '../cycle/types';

export type EnergyMatch = 'low' | 'medium' | 'high';

export type GoalStatus = 'active' | 'paused_gently' | 'completed';

export interface CycleGoal {
  id: string;
  title: string;
  note: string;
  phase: CyclePhase;
  energyMatch: EnergyMatch;
  status: GoalStatus;
  adaptedMessage: string | null;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface PhaseGoalSuggestion {
  title: string;
  note: string;
  phase: CyclePhase;
  energyMatch: EnergyMatch;
}
