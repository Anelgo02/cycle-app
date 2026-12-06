import { InMemoryGoalsRepository } from '../goalsRepository';
import type { WellnessGoal, GoalCheckIn } from '@/domain/goals/types';

describe('InMemoryGoalsRepository contract', () => {
  const userId = 'user-demo-1';
  let repo: InMemoryGoalsRepository;

  beforeEach(() => {
    repo = new InMemoryGoalsRepository();
  });

  it('creates a goal and retrieves it', async () => {
    const newGoal = await repo.createGoal({
      userId,
      title: 'Test Goal',
      category: 'energia' as any,
      preferredPhases: ['menstrual'] as any,
    });
    expect(newGoal).toMatchObject({
      id: expect.any(String),
      userId,
      title: 'Test Goal',
      category: 'energia',
      preferredPhases: ['menstrual'],
      isActive: true,
    });

    const goals = await repo.listGoals(userId);
    expect(goals).toHaveLength(4); // 3 preloaded + 1 new
  });

  it('toggles goal active state', async () => {
    const [existingGoal] = (await repo.listGoals(userId)).slice(-1);
    const updated = await repo.toggleGoalActive(userId, existingGoal.id, false);
    expect(updated.isActive).toBe(false);
    const afterToggle = await repo.toggleGoalActive(userId, existingGoal.id, true);
    expect(afterToggle.isActive).toBe(true);
  });

  it('deletes a goal', async () => {
    const [existingGoal] = (await repo.listGoals(userId)).slice(-1);
    await repo.deleteGoal(userId, existingGoal.id);
    const goalsAfter = await repo.listGoals(userId);
    expect(goalsAfter.find((g) => g.id === existingGoal.id)).toBeUndefined();
  });

  it('toggles check‑in idempotently for a date', async () => {
    const [goal] = (await repo.listGoals(userId)).slice(0, 1);
    const firstToggle = await repo.toggleGoalCheckInForDate(userId, goal.id, '2026-12-10');
    expect(firstToggle.completed).toBe(true);

    const secondToggle = await repo.toggleGoalCheckInForDate(userId, goal.id, '2026-12-10');
    expect(secondToggle.completed).toBe(false);
  });
});
