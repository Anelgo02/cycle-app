import { validateGoalTitle, getPhaseAlignedGoals, countGentleCheckIns, hasCheckInOnDate } from '../goalEngine';
import type { WellnessGoal, GoalCheckIn } from '../types';

describe('validateGoalTitle', () => {
  it('accepts valid title', () => {
    const res = validateGoalTitle('My goal');
    expect(res.valid).toBe(true);
    expect(res.normalizedTitle).toBe('My goal');
  });

  it('rejects empty title after trim', () => {
    const res = validateGoalTitle('   ');
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Title cannot be empty');
  });

  it('rejects too long title', () => {
    const long = 'a'.repeat(81);
    const res = validateGoalTitle(long);
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Title must not exceed 80 characters');
  });
});

describe('getPhaseAlignedGoals', () => {
  const goals: WellnessGoal[] = [
    { id: '1', userId: 'u', title: 'A', category: 'energia', preferredPhases: [], isActive: true, createdAt: '2024-01-01' },
    { id: '2', userId: 'u', title: 'B', category: 'riposo', preferredPhases: ['menstrual'], isActive: true, createdAt: '2024-01-02' },
    { id: '3', userId: 'u', title: 'C', category: 'movimento', preferredPhases: ['follicular'], isActive: false, createdAt: '2024-01-03' },
  ];

  it('filters inactive goals', () => {
    const res = getPhaseAlignedGoals(goals, 'menstrual');
    expect(res).toHaveLength(2);
    expect(res.map(g => g.id)).toEqual(['1','2']);
  });

  it('marks recommended correctly', () => {
    const res = getPhaseAlignedGoals(goals, 'menstrual');
    const ids = res.map(g=>g.id);
    // goal 1 is universal (preferredPhases empty) so first
    expect(res[0].id).toBe('1');
    expect(res[0].isRecommendedForPhase).toBe(true);
    // goal 2 matches current phase
    expect(res[1].id).toBe('2');
    expect(res[1].isRecommendedForPhase).toBe(true);
  });
});

describe('countGentleCheckIns', () => {
  const checkins: GoalCheckIn[] = [
    { id: 'c1', goalId: '1', userId: 'u', date: '2024-01-01' },
    { id: 'c2', goalId: '1', userId: 'u', date: '2024-01-02' },
    { id: 'c3', goalId: '2', userId: 'u', date: '2024-01-01' },
  ];

  it('counts correctly for a goal', () => {
    expect(countGentleCheckIns('1', checkins)).toBe(2);
    expect(countGentleCheckIns('2', checkins)).toBe(1);
    expect(countGentleCheckIns('3', checkins)).toBe(0);
  });
});

describe('hasCheckInOnDate', () => {
  const checkins: GoalCheckIn[] = [
    { id: 'c1', goalId: '1', userId: 'u', date: '2024-01-01' },
  ];

  it('detects existing date', () => {
    expect(hasCheckInOnDate('1','2024-01-01',checkins)).toBe(true);
    expect(hasCheckInOnDate('1','2024-01-02',checkins)).toBe(false);
    expect(hasCheckInOnDate('2','2024-01-01',checkins)).toBe(false);
  });
});