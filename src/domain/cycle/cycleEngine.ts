import type {
  CircleCycleProjection,
  CycleConfigInput,
  CyclePhase,
  CycleSnapshot,
  SharingVisibility,
  SupportMood,
} from './types';

export const DEFAULT_CYCLE_LENGTH = 28;
export const DEFAULT_PERIOD_LENGTH = 5;
export const MIN_CYCLE_LENGTH = 20;
export const MAX_CYCLE_LENGTH = 45;
export const MIN_PERIOD_LENGTH = 2;
export const MAX_PERIOD_LENGTH = 10;

const MS_PER_DAY = 86_400_000;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export class CycleDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CycleDomainError';
  }
}

/**
 * Parses an ISO YYYY-MM-DD date string into a UTC midnight timestamp
 * so daylight saving time transitions never shift cycle day counts.
 */
export function parseIsoDateToUtcMs(isoDate: string): number {
  const match = ISO_DATE_REGEX.exec(isoDate.trim());
  if (!match) {
    throw new CycleDomainError(`Data non valida "${isoDate}". Usa il formato YYYY-MM-DD.`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new CycleDomainError(`Data di calendario inesistente "${isoDate}".`);
  }

  return utcMs;
}

export function formatUtcMsToIsoDate(utcMs: number): string {
  const date = new Date(utcMs);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const utcMs = parseIsoDateToUtcMs(isoDate);
  return formatUtcMsToIsoDate(utcMs + days * MS_PER_DAY);
}

export function validateCycleLength(cycleLength?: number): number {
  const resolved = cycleLength ?? DEFAULT_CYCLE_LENGTH;
  if (!Number.isInteger(resolved) || resolved < MIN_CYCLE_LENGTH || resolved > MAX_CYCLE_LENGTH) {
    throw new CycleDomainError(
      `La durata del ciclo deve essere un intero tra ${MIN_CYCLE_LENGTH} e ${MAX_CYCLE_LENGTH} giorni.`
    );
  }
  return resolved;
}

export function validatePeriodLength(periodLength: number | undefined, cycleLength: number): number {
  const resolved = periodLength ?? DEFAULT_PERIOD_LENGTH;
  if (!Number.isInteger(resolved) || resolved < MIN_PERIOD_LENGTH || resolved > MAX_PERIOD_LENGTH) {
    throw new CycleDomainError(
      `La durata del flusso deve essere un intero tra ${MIN_PERIOD_LENGTH} e ${MAX_PERIOD_LENGTH} giorni.`
    );
  }
  if (resolved >= cycleLength - 4) {
    throw new CycleDomainError(
      'La durata del flusso deve lasciare spazio alle fasi successive del ciclo.'
    );
  }
  return resolved;
}

interface PhaseRange {
  phase: CyclePhase;
  startDay: number;
  endDay: number;
}

export function getPhaseRanges(cycleLength: number, periodLength: number): PhaseRange[] {
  const ovulationDay = Math.max(periodLength + 2, cycleLength - 14);
  const ovulationStart = Math.max(periodLength + 1, ovulationDay - 1);
  const ovulationEnd = Math.min(cycleLength - 1, ovulationDay + 1);

  const ranges: PhaseRange[] = [
    { phase: 'menstrual', startDay: 1, endDay: periodLength },
  ];

  if (ovulationStart > periodLength + 1) {
    ranges.push({
      phase: 'follicular',
      startDay: periodLength + 1,
      endDay: ovulationStart - 1,
    });
  }

  ranges.push({
    phase: 'ovulatory',
    startDay: ovulationStart,
    endDay: ovulationEnd,
  });

  if (ovulationEnd < cycleLength) {
    ranges.push({
      phase: 'luteal',
      startDay: ovulationEnd + 1,
      endDay: cycleLength,
    });
  }

  return ranges;
}

/**
 * Pure domain calculation of current cycle day, phase, and next-period projection.
 */
export function calculateCycleSnapshot(
  config: CycleConfigInput,
  targetIsoDate: string
): CycleSnapshot {
  const cycleLength = validateCycleLength(config.cycleLength);
  const periodLength = validatePeriodLength(config.periodLength, cycleLength);

  const startMs = parseIsoDateToUtcMs(config.lastPeriodStartDate);
  const targetMs = parseIsoDateToUtcMs(targetIsoDate);
  const daysElapsed = Math.floor((targetMs - startMs) / MS_PER_DAY);

  if (daysElapsed < 0) {
    throw new CycleDomainError(
      'La data di riferimento non può precedere l’inizio dell’ultimo ciclo registrato.'
    );
  }

  const cycleNumber = Math.floor(daysElapsed / cycleLength) + 1;
  const dayInCycle = (daysElapsed % cycleLength) + 1;
  const isPredicted = cycleNumber > 1;
  const daysUntilNextPeriod = cycleLength - dayInCycle + 1;
  const nextPeriodStartDate = addDaysToIsoDate(targetIsoDate, daysUntilNextPeriod);

  const ranges = getPhaseRanges(cycleLength, periodLength);
  const matchedRange = ranges.find(
    (range) => dayInCycle >= range.startDay && dayInCycle <= range.endDay
  );

  if (!matchedRange) {
    throw new CycleDomainError(`Impossibile determinare la fase per il giorno ${dayInCycle}.`);
  }

  const phaseSpan = matchedRange.endDay - matchedRange.startDay + 1;
  const dayWithinPhase = dayInCycle - matchedRange.startDay + 1;
  const phaseProgress = Number((dayWithinPhase / phaseSpan).toFixed(2));

  return {
    dayInCycle,
    cycleNumber,
    isPredicted,
    phase: matchedRange.phase,
    cycleLength,
    periodLength,
    daysUntilNextPeriod,
    nextPeriodStartDate,
    phaseProgress,
  };
}

/**
 * Privacy-by-Design projection: strips clinical dates, cycle day numbers,
 * and returns null when visibility is private.
 */
export function createCircleProjection(
  snapshot: CycleSnapshot,
  visibility: SharingVisibility,
  supportMood: SupportMood | null = null
): CircleCycleProjection | null {
  if (visibility === 'private') {
    return null;
  }

  return {
    phase: snapshot.phase,
    supportMood,
  };
}
