import type { CyclePhase, PhaseMetadata } from './types';

export const PHASE_METADATA: Record<CyclePhase, PhaseMetadata> = {
  menstrual: {
    phase: 'menstrual',
    labelIt: 'Fase Mestruale',
    shortLabelIt: 'Mestruale',
    energyProfileIt: 'Energia bassa e introspettiva: spazio per recupero e lentezza.',
    goalGuidanceIt: 'Riduci il carico: privilegia micro-obiettivi gentili e riposo.',
    empathicPromptIt: 'Oggi mi farebbe bene un po’ di dolcezza e zero pressioni.',
    accentHex: '#B84A62',
    softBgHex: '#FDF2F4',
  },
  follicular: {
    phase: 'follicular',
    labelIt: 'Fase Follicolare',
    shortLabelIt: 'Follicolare',
    energyProfileIt: 'Energia in risalita, curiosità e chiarezza mentale.',
    goalGuidanceIt: 'Ottimo momento per pianificare, avviare nuovi goal e sperimentare.',
    empathicPromptIt: 'Sento nuova energia e voglia di costruire con calma.',
    accentHex: '#2F855A',
    softBgHex: '#F0FDF4',
  },
  ovulatory: {
    phase: 'ovulatory',
    labelIt: 'Fase Ovulatoria',
    shortLabelIt: 'Ovulatoria',
    energyProfileIt: 'Picco di apertura relazionale, espressione e slancio.',
    goalGuidanceIt: 'Dedica tempo ai goal condivisi, dialoghi importanti e slancio creativo.',
    empathicPromptIt: 'Mi sento aperta alla connessione e pronta a sostenere le altre.',
    accentHex: '#C07A28',
    softBgHex: '#FFFBEB',
  },
  luteal: {
    phase: 'luteal',
    labelIt: 'Fase Luteale',
    shortLabelIt: 'Luteale',
    energyProfileIt: 'Energia più selettiva e sensibilità accentuata verso la fine.',
    goalGuidanceIt: 'Consolida e chiudi attività in sospeso senza sovraccaricarti.',
    empathicPromptIt: 'Sto proteggendo i miei confini e il mio ritmo interiore.',
    accentHex: '#6B4E9B',
    softBgHex: '#F5F3FF',
  },
};

export function getPhaseMetadata(phase: CyclePhase): PhaseMetadata {
  return PHASE_METADATA[phase];
}
