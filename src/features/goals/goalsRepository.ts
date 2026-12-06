import type { CycleGoal, EnergyMatch, GoalStatus } from '@/domain/goals/types';
import type { CyclePhase } from '@/domain/goals/types';
import { createCycleGoal, transitionGoalStatus, adaptGoalToCurrentPhase } from '@/domain/goals/goalsEngine';

export interface GoalsRepository {
  listGoals(userId: string): Promise<CycleGoal[]>;
  createGoal(userId: string, input: { title: string; note: string; phase: CyclePhase; energyMatch: EnergyMatch }): Promise<CycleGoal>;
  updateGoalStatus(userId: string, goalId: string, nextStatus: GoalStatus): Promise<CycleGoal>;
  adaptGoalPhase(userId: string, goalId: string, currentPhase: CyclePhase): Promise<CycleGoal>;
  deleteGoal(userId: string, goalId: string): Promise<void>;
}

export class InMemoryGoalsRepository implements GoalsRepository {
  private readonly goals = new Map<string, CycleGoal[]>();

  constructor() {
    // Prepopulate demo data for user-demo-1
    const demoUserId = 'user-demo-1';
    const now = new Date().toISOString();
    const demoGoals: CycleGoal[] = [
      createCycleGoal({
        id: crypto.randomUUID(),
        title: 'Spostare una riunione o impegno non urgente',
        note: 'Proteggi il tuo ritmo quando il corpo chiede lentezza.',
        phase: 'menstrual',
        energyMatch: 'low',
        nowIso: now,
      }),
      createCycleGoal({
        id: crypto.randomUUID(),
        title: 'Camminata esplorativa di 25 minuti all’aria aperta',
        note: 'Movimento leggero per accompagnare la risalita energetica.',
        phase: 'follicular',
        energyMatch: 'medium',
        nowIso: now,
      }),
      createCycleGoal({
        id: crypto.randomUUID(),
        title: 'Rituale di ascolto guidato',
        note: 'Pianifica un momento di pausa per ascoltare te stesso.',
        phase: 'luteal',
        energyMatch: 'medium',
        nowIso: now,
      }),
    ];
    this.goals.set(demoUserId, demoGoals.map(g => ({ ...g } )));
  }

  async listGoals(userId: string): Promise<CycleGoal[]> {
    return (this.goals.get(userId) ?? []).map(g => ({ ...g }));
  }

  async createGoal(userId: string, input: { title: string; note: string; phase: CyclePhase; energyMatch: EnergyMatch }): Promise<CycleGoal> {
    const newGoal = createCycleGoal({
      id: crypto.randomUUID(),
      title: input.title,
      note: input.note,
      phase: input.phase,
      energyMatch: input.energyMatch,
      nowIso: new Date().toISOString(),
    });
    const arr = this.goals.get(userId) ?? [];
    arr.push(newGoal);
    this.goals.set(userId, arr.map(g => ({ ...g })));
    return { ...newGoal };
  }

  async updateGoalStatus(userId: string, goalId: string, nextStatus: GoalStatus): Promise<CycleGoal> {
    const arr = this.goals.get(userId) ?? [];
    const idx = arr.findIndex(g => g.id === goalId);
    if (idx === -1) throw new Error('Goal not found');
    const updated = transitionGoalStatus(arr[idx], nextStatus, new Date().toISOString());
    arr.splice(idx, 1, updated);
    this.goals.set(userId, arr.map(g => ({ ...g })));
    return { ...updated };
  }

  async adaptGoalPhase(userId: string, goalId: string, currentPhase: CyclePhase): Promise<CycleGoal> {
    const arr = this.goals.get(userId) ?? [];
    const idx = arr.findIndex(g => g.id === goalId);
    if (idx === -1) throw new Error('Goal not found');
    const updated = adaptGoalToCurrentPhase(arr[idx], currentPhase, new Date().toISOString());
    arr.splice(idx, 1, updated);
    this.goals.set(userId, arr.map(g => ({ ...g })));
    return { ...updated };
  }

  async deleteGoal(userId: string, goalId: string): Promise<void> {
    const arr = this.goals.get(userId) ?? [];
    const newArr = arr.filter(g => g.id !== goalId);
    this.goals.set(userId, newArr.map(g => ({ ...g })));
  }
}
