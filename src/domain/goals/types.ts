export type GoalCategory = 'energia' | 'riposo' | 'movimento' | 'cura_di_se';

import type { CyclePhase } from '../cycle/types';

export interface WellnessGoal {
  id: string;
  userId: string;
  title: string;
  category: GoalCategory;
  preferredPhases: CyclePhase[];
  isActive: boolean;
  createdAt: string;
}

export interface GoalCheckIn {
  id: string;
  goalId: string;
  userId: string;
  date: string; // YYYY-MM-DD
}

export type PhaseAlignedGoal = WellnessGoal & { isRecommendedForPhase: boolean };
