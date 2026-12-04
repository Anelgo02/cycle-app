import {
    TrackingDomainError,
    sanitizeSymptoms,
    validateCreateCycleLogInput,
    validateCreateDiaryEntryInput,
    validateIsoDateString,
    validateUpdateCycleLogInput,
    validateUpdateDiaryEntryInput,
} from '../trackingValidation';
import {
    MAX_DIARY_CONTENT_LENGTH,
    MAX_NOTES_LENGTH,
    MAX_SYMPTOMS_COUNT,
    type CycleLog,
    type DiaryEntry,
} from '../types';

describe('trackingValidation', () => {
  describe('validateIsoDateString', () => {
    it('accetta una data valida YYYY-MM-DD', () => {
      expect(validateIsoDateString(' 2026-12-04 ', 'test')).toBe('2026-12-04');
    });

    it('rifiuta formati errati o date inesistenti sul calendario', () => {
      expect(() => validateIsoDateString('04/12/2026', 'test')).toThrow(
        TrackingDomainError
      );
      expect(() => validateIsoDateString('2026-02-30', 'test')).toThrow(
        TrackingDomainError
      );
    });
  });

  describe('validateCreateCycleLogInput', () => {
    it('valida e sanitizza un log ciclo completo', () => {
      const result = validateCreateCycleLogInput({
        startDate: '2026-12-01',
        endDate: '2026-12-05',
        flowIntensity: 'medium',
        notes: '  Primo giorno tranquillo\u0000  ',
      });

      expect(result).toEqual({
        startDate: '2026-12-01',
        endDate: '2026-12-05',
        flowIntensity: 'medium',
        notes: 'Primo giorno tranquillo',
      });
    });

    it('permette endDate nullo o omesso per un ciclo appena iniziato', () => {
      const result = validateCreateCycleLogInput({
        startDate: '2026-12-04',
      });

      expect(result.endDate).toBeNull();
      expect(result.flowIntensity).toBeNull();
      expect(result.notes).toBe('');
    });

    it('rifiuta endDate precedente a startDate', () => {
      expect(() =>
        validateCreateCycleLogInput({
          startDate: '2026-12-05',
          endDate: '2026-12-02',
        })
      ).toThrow(TrackingDomainError);
    });

    it('rifiuta note oltre il limite massimo', () => {
      expect(() =>
        validateCreateCycleLogInput({
          startDate: '2026-12-01',
          notes: 'a'.repeat(MAX_NOTES_LENGTH + 1),
        })
      ).toThrow(TrackingDomainError);
    });
  });

  describe('validateUpdateCycleLogInput', () => {
    const existing: CycleLog = {
      id: 'log-1',
      userId: 'user-1',
      startDate: '2026-12-01',
      endDate: null,
      flowIntensity: 'light',
      notes: 'Note iniziali',
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    };

    it('aggiorna solo i campi passati mantenendo la coerenza tra date', () => {
      const updated = validateUpdateCycleLogInput(existing, {
        endDate: '2026-12-04',
      });

      expect(updated.startDate).toBe('2026-12-01');
      expect(updated.endDate).toBe('2026-12-04');
      expect(updated.flowIntensity).toBe('light');
    });

    it('rifiuta un aggiornamento in cui endDate diventa precedente a startDate', () => {
      expect(() =>
        validateUpdateCycleLogInput(existing, { endDate: '2026-11-28' })
      ).toThrow(TrackingDomainError);
    });
  });

  describe('sanitizeSymptoms', () => {
    it('ripulisce spazi, caratteri di controllo e duplicati case-insensitive', () => {
      expect(
        sanitizeSymptoms(['  Stanchezza ', 'stanchezza', '', 'Mal di testa\u0007'])
      ).toEqual(['Stanchezza', 'Mal di testa']);
    });

    it('rifiuta troppi sintomi', () => {
      const tooMany = Array.from(
        { length: MAX_SYMPTOMS_COUNT + 1 },
        (_, i) => `sintomo-${i}`
      );
      expect(() => sanitizeSymptoms(tooMany)).toThrow(TrackingDomainError);
    });
  });

  describe('validateCreateDiaryEntryInput & validateUpdateDiaryEntryInput', () => {
    it('valida una voce di diario con umore, sintomi e testo preservando gli a capo', () => {
      const result = validateCreateDiaryEntryInput({
        entryDate: '2026-12-04',
        mood: 'serene',
        symptoms: ['Crampi lievi', 'crampi lievi'],
        content: '  Oggi mi sono concessa una pausa.\nMi sento meglio.  ',
      });

      expect(result).toEqual({
        entryDate: '2026-12-04',
        mood: 'serene',
        symptoms: ['Crampi lievi'],
        content: 'Oggi mi sono concessa una pausa.\nMi sento meglio.',
      });
    });

    it('rifiuta una voce completamente vuota senza umore, sintomi né testo', () => {
      expect(() =>
        validateCreateDiaryEntryInput({
          entryDate: '2026-12-04',
          content: '   ',
        })
      ).toThrow(TrackingDomainError);
    });

    it('rifiuta testo del diario oltre il limite massimo', () => {
      expect(() =>
        validateCreateDiaryEntryInput({
          entryDate: '2026-12-04',
          content: 'x'.repeat(MAX_DIARY_CONTENT_LENGTH + 1),
        })
      ).toThrow(TrackingDomainError);
    });

    it('impedisce di svuotare completamente una voce esistente in aggiornamento', () => {
      const existing: DiaryEntry = {
        id: 'entry-1',
        userId: 'user-1',
        entryDate: '2026-12-04',
        mood: 'tired',
        symptoms: [],
        content: '',
        createdAt: '2026-12-04T09:00:00.000Z',
        updatedAt: '2026-12-04T09:00:00.000Z',
      };

      expect(() =>
        validateUpdateDiaryEntryInput(existing, { mood: null, content: '' })
      ).toThrow(TrackingDomainError);
    });
  });
});