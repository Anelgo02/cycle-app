import type { CyclePhase } from '../cycle/types';
import type { CycleGoal, EnergyMatch, GoalStatus, PhaseGoalSuggestion } from './types';

export const ENERGY_MATCH_LABELS: Record<EnergyMatch, string> = {
  low: 'Bassa energia',
  medium: 'Energia dolce',
  high: 'Alta energia',
};

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  active: 'In corso',
  paused_gently: 'Rimandato con cura',
  completed: 'Completato',
};

export const PHASE_GOAL_SUGGESTIONS: Record<CyclePhase, PhaseGoalSuggestion[]> = {
  menstrual: [
    {
      title: '15 minuti di lettura o tisana calda senza schermi',
      note: 'Piccolo spazio rigenerante senza obiettivi di produttività.',
      phase: 'menstrual',
      energyMatch: 'low',
    },
    {
      title: 'Spostare una riunione o impegno non urgente',
      note: 'Proteggi il tuo ritmo quando il corpo chiede lentezza.',
      phase: 'menstrual',
      energyMatch: 'low',
    },
  ],
  follicular: [
    {
      title: 'Buttate giù 3 idee per un progetto che ti incuriosisce',
      note: 'La mente è più aperta alle novità e alle connessioni.',
      phase: 'follicular',
      energyMatch: 'medium',
    },
    {
      title: 'Camminata esplorativa di 25 minuti all’aria aperta',
      note: 'Movimento leggero per accompagnare la risalita energetica.',
      phase: 'follicular',
      energyMatch: 'medium',
    },
  ],
  ovulatory: [
    {
      title: 'Affrontare una conversazione importante o creativa',
      note: 'Sfrutta la chiarezza espressiva e la facilità di relazione.',
      phase: 'ovulatory',
      energyMatch: 'high',
    },
    {
      title: 'Allenamento o danza con ritmo sostenuto',
      note: 'Ascolta la vitalità del corpo in modo gioioso.',
      phase: 'ovulatory',
      energyMatch: 'high',
    },
  ],
  luteal: [
    {
      title: 'Chiudere un compito in sospeso prima di rallentare',
      note: 'Senso di ordine e completamento senza sovraccaricarti.',
      phase: 'luteal',
      energyMatch: 'medium',
    },
    {
      title: 'Preparare l’agenda leggera per la prossima fase mestruale',
      note: 'Prenditi cura della te di domani con anticipo.',
      phase: 'luteal',
      energyMatch: 'low',
    },
  ],
};

export function createCycleGoal(input: {
  id: string;
  title: string;
  note: string;
  phase: CyclePhase;
  energyMatch: EnergyMatch;
  nowIso?: string;
}): CycleGoal {
  const cleanTitle = input.title.trim();
  if (cleanTitle.length < 3) {
    throw new Error('Inserisci un titolo di almeno 3 caratteri per il tuo obiettivo.');
  }
  const now = input.nowIso ?? new Date().toISOString();
  return {
    id: input.id,
    title: cleanTitle,
    note: input.note.trim(),
    phase: input.phase,
    energyMatch: input.energyMatch,
    status: 'active',
    adaptedMessage: null,
    createdAtIso: now,
    updatedAtIso: now,
  };
}

/**
 * Non-punitive status transition: pausing gently carries zero penalty, zero streak break.
 */
export function transitionGoalStatus(
  goal: CycleGoal,
  nextStatus: GoalStatus,
  nowIso: string = new Date().toISOString()
): CycleGoal {
  const adaptedMessage =
    nextStatus === 'paused_gently'
      ? 'Rimandato senza penalità: il tuo ritmo cambia ed è normale così.'
      : nextStatus === 'completed'
      ? 'Completato con ascolto e rispetto delle tue energie.'
      : null;

  return {
    ...goal,
    status: nextStatus,
    adaptedMessage,
    updatedAtIso: nowIso,
  };
}

/**
 * Adapts a goal gently to the user's current cycle phase energy.
 */
export function adaptGoalToCurrentPhase(
  goal: CycleGoal,
  currentPhase: CyclePhase,
  nowIso: string = new Date().toISOString()
): CycleGoal {
  if (currentPhase === 'menstrual' && goal.energyMatch === 'high') {
    return {
      ...goal,
      energyMatch: 'low',
      adaptedMessage:
        'Adattato alla fase mestruale: ridotto a una versione dolce da 10 minuti o rimandabile.',
      updatedAtIso: nowIso,
    };
  }
  if (currentPhase === 'luteal' && goal.energyMatch === 'high') {
    return {
      ...goal,
      energyMatch: 'medium',
      adaptedMessage:
        'Adattato alla fase luteale: ritmo alleggerito per proteggere le energie.',
      updatedAtIso: nowIso,
    };
  }
  return {
    ...goal,
    adaptedMessage: `Sincronizzato con la tua fase ${currentPhase}.`,
    updatedAtIso: nowIso,
  };
}