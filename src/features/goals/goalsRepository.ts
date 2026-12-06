import type { WellnessGoal, GoalCheckIn } from '@/domain/goals/types';
import type { GoalCategory, CyclePhase } from '@/domain/goals/types';

export interface GoalsRepository {
  listGoals(userId: string): Promise<WellnessGoal[]>;
  createGoal(input: {
    userId: string;
    title: string;
    category: GoalCategory;
    preferredPhases: CyclePhase[];
  }): Promise<WellnessGoal>;
  toggleGoalActive(userId: string, goalId: string, isActive: boolean): Promise<WellnessGoal>;
  deleteGoal(userId: string, goalId: string): Promise<void>;
  listCheckIns(userId: string): Promise<GoalCheckIn[]>;
  toggleGoalCheckInForDate(userId: string, goalId: string, date: string): Promise<{ completed: boolean }>;
}

export class InMemoryGoalsRepository implements GoalsRepository {
  private readonly goals = new Map<string, WellnessGoal[]>();
  private readonly checkIns = new Map<string, GoalCheckIn[]>();

  constructor() {
    // Prepopulate demo data for user-demo-1
    const demoUserId = 'user-demo-1';
    const now = new Date().toISOString();
    const demoGoals: WellnessGoal[] = [
      {
        id: crypto.randomUUID(),
        userId: demoUserId,
        title: 'Riposo extra senza sensi di colpa',
        category: 'riposo' as any,
        preferredPhases: ['menstrual', 'luteal'] as any,
        isActive: true,
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        userId: demoUserId,
        title: 'Camminata leggera all’aperto',
        category: 'movimento' as any,
        preferredPhases: ['follicular', 'ovulatory'] as any,
        isActive: true,
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        userId: demoUserId,
        title: 'Idratazione e respiro lento',
        category: 'energia' as any,
        preferredPhases: [] as any,
        isActive: true,
        createdAt: now,
      },
    ];
    this.goals.set(demoUserId, demoGoals.map(g => ({ ...g } )));
  }

  async listGoals(userId: string): Promise<WellnessGoal[]> {
    return (this.goals.get(userId) ?? []).map(g => ({ ...g }));
  }

  async createGoal(input: { userId: string; title: string; category: GoalCategory; preferredPhases: CyclePhase[] }): Promise<WellnessGoal> {
    const { userId, title, category, preferredPhases } = input;
    const newGoal: WellnessGoal = {
      id: crypto.randomUUID(),
      userId,
      title,
      category,
      preferredPhases,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const arr = this.goals.get(userId) ?? [];
    arr.push(newGoal);
    this.goals.set(userId, arr.map(g => ({ ...g })));
    return { ...newGoal };
  }

  async toggleGoalActive(userId: string, goalId: string, isActive: boolean): Promise<WellnessGoal> {
    const arr = this.goals.get(userId) ?? [];
    const idx = arr.findIndex(g => g.id === goalId);
    if (idx === -1) throw new Error('Goal not found');
    const updated = { ...arr[idx], isActive };
    arr.splice(idx, 1, updated);
    this.goals.set(userId, arr.map(g => ({ ...g })));
    return { ...updated };
  }

  async deleteGoal(userId: string, goalId: string): Promise<void> {
    const arr = this.goals.get(userId) ?? [];
    const newArr = arr.filter(g => g.id !== goalId);
    this.goals.set(userId, newArr.map(g => ({ ...g })));
  }

  async listCheckIns(userId: string): Promise<GoalCheckIn[]> {
    return (this.checkIns.get(userId) ?? []).map(ci => ({ ...ci }));
  }

  async toggleGoalCheckInForDate(userId: string, goalId: string, date: string): Promise<{ completed: boolean }> {
    const arr = this.checkIns.get(userId) ?? [];
    const existingIdx = arr.findIndex(ci => ci.goalId === goalId && ci.date === date);
    if (existingIdx !== -1) {
      arr.splice(existingIdx, 1);
      this.checkIns.set(userId, arr.map(ci => ({ ...ci })));
      return { completed: false };
    }
    const newCheckIn: GoalCheckIn = {
      id: crypto.randomUUID(),
      goalId,
      userId,
      date,
    };
    arr.push(newCheckIn);
    this.checkIns.set(userId, arr.map(ci => ({ ...ci })));
    return { completed: true };
  }
}
