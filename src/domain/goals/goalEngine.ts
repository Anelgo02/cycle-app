import type { CyclePhase } from '../cycle/types';
import type { WellnessGoal, PhaseAlignedGoal, GoalCheckIn } from './types';

export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalizedTitle?: string;
}

/**
 * Validate a goal title.
 * Trims whitespace and ensures non‑empty and <=80 chars.
 */
export function validateGoalTitle(title: string): ValidationResult {
  const trimmed = title.trim();
  if (!trimmed) {
    return { valid: false, error: 'Title cannot be empty' };
  }
  if (trimmed.length > 80) {
    return { valid: false, error: 'Title must not exceed 80 characters' };
  }
  return { valid: true, normalizedTitle: trimmed };
}

/**
 * Return goals aligned with the current phase.
 */
export function getPhaseAlignedGoals(
  goals: WellnessGoal[],
  currentPhase: CyclePhase,
): PhaseAlignedGoal[] {
  const filtered = goals.filter((g) => g.isActive);
  const aligned = filtered.map<PhaseAlignedGoal>((g) => ({
    ...g,
    isRecommendedForPhase:
      g.preferredPhases.length === 0 || g.preferredPhases.includes(currentPhase),
  }));

  // stable sort: recommended first, preserve original order otherwise
  return aligned.sort((a, b) => {
    if (a.isRecommendedForPhase && !b.isRecommendedForPhase) return -1;
    if (!a.isRecommendedForPhase && b.isRecommendedForPhase) return 1;
    return 0;
  });
}

/**
 * Count check‑ins for a goal.
 */
export function countGentleCheckIns(
  goalId: string,
  checkIns: GoalCheckIn[],
): number {
  return checkIns.filter((ci) => ci.goalId === goalId).length;
}

/**
 * Verify if a goal has a check‑in on the given date.
 */
export function hasCheckInOnDate(
  goalId: string,
  date: string,
  checkIns: GoalCheckIn[],
): boolean {
  return checkIns.some((ci) => ci.goalId === goalId && ci.date === date);
}
