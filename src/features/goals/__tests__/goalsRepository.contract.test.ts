import { InMemoryGoalsRepository } from '../goalsRepository';

describe('InMemoryGoalsRepository contract', () => {
  const userId = 'user-demo-1';
  let repo: InMemoryGoalsRepository;

  beforeEach(() => {
    repo = new InMemoryGoalsRepository();
  });

  it('creates a goal and retrieves it', async () => {
    const newGoal = await repo.createGoal(userId, {
      title: 'Test Goal',
      note: 'Test note',
      phase: 'menstrual' as any,
      energyMatch: 'low' as any,
    });
    expect(newGoal).toMatchObject({
      id: expect.any(String),
      title: 'Test Goal',
      note: 'Test note',
      phase: 'menstrual',
      energyMatch: 'low',
      status: 'active',
      adaptedMessage: null,
    });

    const goals = await repo.listGoals(userId);
    expect(goals).toHaveLength(4); // 3 preloaded + 1 new
  });

  it('updates goal status to paused_gently and completed', async () => {
    const [existingGoal] = (await repo.listGoals(userId)).slice(-1);
    const paused = await repo.updateGoalStatus(userId, existingGoal.id, 'paused_gently' as any);
    expect(paused.status).toBe('paused_gently');
    expect(paused.adaptedMessage).toBe('Rimandato senza penalità: il tuo ritmo cambia ed è normale così.');

    const completed = await repo.updateGoalStatus(userId, existingGoal.id, 'completed' as any);
    expect(completed.status).toBe('completed');
    expect(completed.adaptedMessage).toBe('Completato con ascolto e rispetto delle tue energie.');
  });

  it('adapts goal to current phase', async () => {
    const [goal] = (await repo.listGoals(userId)).slice(0, 1);
    const adapted = await repo.adaptGoalPhase(userId, goal.id, 'menstrual' as any);
    expect(adapted.phase).toBe('menstrual');
    // energyMatch may change based on logic
    if (goal.energyMatch === 'high') {
      expect(adapted.energyMatch).toBe('low');
    } else {
      expect(adapted.energyMatch).toBe(goal.energyMatch);
    }
  });

  it('deletes a goal', async () => {
    const [existingGoal] = (await repo.listGoals(userId)).slice(-1);
    await repo.deleteGoal(userId, existingGoal.id);
    const goalsAfter = await repo.listGoals(userId);
    expect(goalsAfter.find((g) => g.id === existingGoal.id)).toBeUndefined();
  });
});
