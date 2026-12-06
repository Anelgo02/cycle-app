import {
    adaptGoalToCurrentPhase,
    createCycleGoal,
    PHASE_GOAL_SUGGESTIONS,
    transitionGoalStatus,
} from '../goalsEngine';

describe('goalsEngine', () => {
  it('creates a phase-synced goal and validates minimum title length', () => {
    expect(() =>
      createCycleGoal({
        id: 'g-invalid',
        title: 'ab',
        note: '',
        phase: 'follicular',
        energyMatch: 'medium',
      })
    ).toThrow('Inserisci un titolo di almeno 3 caratteri');

    const goal = createCycleGoal({
      id: 'g1',
      title: 'Camminata nel parco',
      note: 'Senza fretta',
      phase: 'follicular',
      energyMatch: 'high',
      nowIso: '2026-12-03T10:00:00.000Z',
    });

    expect(goal.status).toBe('active');
    expect(goal.adaptedMessage).toBeNull();
  });

  it('transitions goal status non-punitively', () => {
    const goal = createCycleGoal({
      id: 'g1',
      title: 'Camminata nel parco',
      note: 'Senza fretta',
      phase: 'follicular',
      energyMatch: 'high',
      nowIso: '2026-12-03T10:00:00.000Z',
    });

    const paused = transitionGoalStatus(
      goal,
      'paused_gently',
      '2026-12-03T12:00:00.000Z'
    );
    expect(paused.status).toBe('paused_gently');
    expect(paused.adaptedMessage).toContain('senza penalità');

    const completed = transitionGoalStatus(
      paused,
      'completed',
      '2026-12-03T18:00:00.000Z'
    );
    expect(completed.status).toBe('completed');
    expect(completed.adaptedMessage).toContain('Completato');
  });

  it('adapts high-energy goals gently to menstrual and luteal phases', () => {
    const goal = createCycleGoal({
      id: 'g1',
      title: 'Corsa al parco',
      note: '',
      phase: 'ovulatory',
      energyMatch: 'high',
      nowIso: '2026-12-03T10:00:00.000Z',
    });

    const menstrualAdapted = adaptGoalToCurrentPhase(
      goal,
      'menstrual',
      '2026-12-04T09:00:00.000Z'
    );
    expect(menstrualAdapted.energyMatch).toBe('low');
    expect(menstrualAdapted.adaptedMessage).toContain('fase mestruale');

    const lutealAdapted = adaptGoalToCurrentPhase(
      goal,
      'luteal',
      '2026-12-05T09:00:00.000Z'
    );
    expect(lutealAdapted.energyMatch).toBe('medium');
    expect(lutealAdapted.adaptedMessage).toContain('fase luteale');
  });

  it('provides curated suggestions for all four cycle phases', () => {
    expect(PHASE_GOAL_SUGGESTIONS.menstrual.length).toBeGreaterThan(0);
    expect(PHASE_GOAL_SUGGESTIONS.follicular.length).toBeGreaterThan(0);
    expect(PHASE_GOAL_SUGGESTIONS.ovulatory.length).toBeGreaterThan(0);
    expect(PHASE_GOAL_SUGGESTIONS.luteal.length).toBeGreaterThan(0);
  });
});