import {
    MAX_DIARY_CONTENT_LENGTH,
    MAX_NOTES_LENGTH,
    MAX_SYMPTOMS_COUNT,
    MAX_SYMPTOM_TAG_LENGTH,
    type CreateCycleLogInput,
    type CreateDiaryEntryInput,
    type CycleLog,
    type DiaryEntry,
    type DiaryMood,
    type FlowIntensity,
    type UpdateCycleLogInput,
    type UpdateDiaryEntryInput,
} from './types';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const VALID_FLOW_INTENSITIES: readonly FlowIntensity[] = [
  'spotting',
  'light',
  'medium',
  'heavy',
];

const VALID_DIARY_MOODS: readonly DiaryMood[] = [
  'serene',
  'energetic',
  'tired',
  'sensitive',
  'anxious',
  'grateful',
];

export class TrackingDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TrackingDomainError';
  }
}

export function validateIsoDateString(rawDate: string, fieldLabel: string): string {
  const cleaned = rawDate.trim();
  if (!ISO_DATE_REGEX.test(cleaned)) {
    throw new TrackingDomainError(
      `La data di ${fieldLabel} deve essere nel formato YYYY-MM-DD.`
    );
  }

  const [yearStr, monthStr, dayStr] = cleaned.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new TrackingDomainError(`La data di ${fieldLabel} non è valida.`);
  }

  return cleaned;
}

export function sanitizeFreeText(
  rawText: string | undefined,
  maxLength: number,
  fieldLabel: string,
  preserveNewlines: boolean = true
): string {
  if (!rawText) {
    return '';
  }

  // Rimuove caratteri di controllo preservando \n e \t se richiesto
  const controlPattern = preserveNewlines
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;

  const cleaned = rawText.replace(controlPattern, '').trim();

  if (cleaned.length > maxLength) {
    throw new TrackingDomainError(
      `Il campo ${fieldLabel} può contenere al massimo ${maxLength} caratteri.`
    );
  }

  return cleaned;
}

export function validateFlowIntensity(
  intensity: FlowIntensity | null | undefined
): FlowIntensity | null {
  if (intensity === undefined || intensity === null) {
    return null;
  }

  if (!VALID_FLOW_INTENSITIES.includes(intensity)) {
    throw new TrackingDomainError('Intensità del flusso non riconosciuta.');
  }

  return intensity;
}

export function validateDiaryMood(
  mood: DiaryMood | null | undefined
): DiaryMood | null {
  if (mood === undefined || mood === null) {
    return null;
  }

  if (!VALID_DIARY_MOODS.includes(mood)) {
    throw new TrackingDomainError('Stato d’animo non riconosciuto.');
  }

  return mood;
}

export function sanitizeSymptoms(rawSymptoms: string[] | undefined): string[] {
  if (!rawSymptoms || rawSymptoms.length === 0) {
    return [];
  }

  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const raw of rawSymptoms) {
    const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim();
    if (!cleaned) {
      continue;
    }
    if (cleaned.length > MAX_SYMPTOM_TAG_LENGTH) {
      throw new TrackingDomainError(
        `Ogni sintomo può avere al massimo ${MAX_SYMPTOM_TAG_LENGTH} caratteri.`
      );
    }

    const dedupeKey = cleaned.toLowerCase();
    if (!seen.has(dedupeKey)) {
      seen.add(dedupeKey);
      normalized.push(cleaned);
    }
  }

  if (normalized.length > MAX_SYMPTOMS_COUNT) {
    throw new TrackingDomainError(
      `Puoi registrare al massimo ${MAX_SYMPTOMS_COUNT} sintomi per voce.`
    );
  }

  return normalized;
}

export function validateCreateCycleLogInput(input: CreateCycleLogInput): {
  startDate: string;
  endDate: string | null;
  flowIntensity: FlowIntensity | null;
  notes: string;
} {
  const startDate = validateIsoDateString(input.startDate, 'inizio ciclo');
  const endDate =
    input.endDate !== undefined && input.endDate !== null && input.endDate !== ''
      ? validateIsoDateString(input.endDate, 'fine ciclo')
      : null;

  if (endDate !== null && endDate < startDate) {
    throw new TrackingDomainError(
      'La data di fine ciclo non può essere precedente alla data di inizio.'
    );
  }

  return {
    startDate,
    endDate,
    flowIntensity: validateFlowIntensity(input.flowIntensity),
    notes: sanitizeFreeText(input.notes, MAX_NOTES_LENGTH, 'note', true),
  };
}

export function validateUpdateCycleLogInput(
  current: CycleLog,
  patch: UpdateCycleLogInput
): {
  startDate: string;
  endDate: string | null;
  flowIntensity: FlowIntensity | null;
  notes: string;
} {
  const startDate =
    patch.startDate !== undefined
      ? validateIsoDateString(patch.startDate, 'inizio ciclo')
      : current.startDate;

  const endDate =
    patch.endDate !== undefined
      ? patch.endDate !== null && patch.endDate !== ''
        ? validateIsoDateString(patch.endDate, 'fine ciclo')
        : null
      : current.endDate;

  if (endDate !== null && endDate < startDate) {
    throw new TrackingDomainError(
      'La data di fine ciclo non può essere precedente alla data di inizio.'
    );
  }

  return {
    startDate,
    endDate,
    flowIntensity:
      patch.flowIntensity !== undefined
        ? validateFlowIntensity(patch.flowIntensity)
        : current.flowIntensity,
    notes:
      patch.notes !== undefined
        ? sanitizeFreeText(patch.notes, MAX_NOTES_LENGTH, 'note', true)
        : current.notes,
  };
}

export function validateCreateDiaryEntryInput(input: CreateDiaryEntryInput): {
  entryDate: string;
  mood: DiaryMood | null;
  symptoms: string[];
  content: string;
} {
  const entryDate = validateIsoDateString(input.entryDate, 'voce del diario');
  const mood = validateDiaryMood(input.mood);
  const symptoms = sanitizeSymptoms(input.symptoms);
  const content = sanitizeFreeText(
    input.content,
    MAX_DIARY_CONTENT_LENGTH,
    'diario',
    true
  );

  if (mood === null && symptoms.length === 0 && content.length === 0) {
    throw new TrackingDomainError(
      'Inserisci almeno uno stato d’animo, un sintomo o una nota nel diario.'
    );
  }

  return {
    entryDate,
    mood,
    symptoms,
    content,
  };
}

export function validateUpdateDiaryEntryInput(
  current: DiaryEntry,
  patch: UpdateDiaryEntryInput
): {
  entryDate: string;
  mood: DiaryMood | null;
  symptoms: string[];
  content: string;
} {
  const entryDate =
    patch.entryDate !== undefined
      ? validateIsoDateString(patch.entryDate, 'voce del diario')
      : current.entryDate;

  const mood =
    patch.mood !== undefined ? validateDiaryMood(patch.mood) : current.mood;

  const symptoms =
    patch.symptoms !== undefined
      ? sanitizeSymptoms(patch.symptoms)
      : current.symptoms;

  const content =
    patch.content !== undefined
      ? sanitizeFreeText(patch.content, MAX_DIARY_CONTENT_LENGTH, 'diario', true)
      : current.content;

  if (mood === null && symptoms.length === 0 && content.length === 0) {
    throw new TrackingDomainError(
      'La voce del diario non può restare completamente vuota.'
    );
  }

  return {
    entryDate,
    mood,
    symptoms,
    content,
  };
}