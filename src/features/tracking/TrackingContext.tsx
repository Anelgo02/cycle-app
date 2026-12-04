import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  CycleLog,
  CreateCycleLogInput,
  UpdateCycleLogInput,
  DiaryEntry,
  CreateDiaryEntryInput,
  UpdateDiaryEntryInput
} from '@/domain/tracking/types';
import { getSupabaseClient } from '@/lib/supabase/client';
import {
  InMemoryTrackingRepository,
  SupabaseTrackingRepository,
  type TrackingRepository
} from './trackingRepository';
import { useAuth } from '@/features/auth/AuthContext';
import { TrackingDomainError } from '@/domain/tracking/trackingValidation';
import { TrackingRepositoryError } from './trackingRepository';

export interface TrackingContextValue {
  cycleLogs: CycleLog[];
  diaryEntries: DiaryEntry[];
  isLoading: boolean;
  error: string | null;
  addCycleLog: (input: CreateCycleLogInput) => Promise<void>;
  editCycleLog: (id: string, patch: UpdateCycleLogInput) => Promise<void>;
  removeCycleLog: (id: string) => Promise<void>;
  addDiaryEntry: (input: CreateDiaryEntryInput) => Promise<void>;
  editDiaryEntry: (id: string, patch: UpdateDiaryEntryInput) => Promise<void>;
  removeDiaryEntry: (id: string) => Promise<void>;
  refreshTracking: () => Promise<void>;
}

const TrackingContext = createContext<TrackingContextValue | null>(null);

function createDefaultTrackingRepository(): TrackingRepository {
  const client = getSupabaseClient();
  return client ? new SupabaseTrackingRepository(client) : new InMemoryTrackingRepository();
}

export function TrackingProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const repo = useMemo(() => createDefaultTrackingRepository(), []);
  const [cycleLogs, setCycleLogs] = useState<CycleLog[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadTracking = useCallback(async () => {
    if (!auth.user) {
      setCycleLogs([]);
      setDiaryEntries([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const [logs, entries] = await Promise.all([
        repo.listCycleLogs(auth.user.id),
        repo.listDiaryEntries(auth.user.id)
      ]);
      setCycleLogs(logs);
      setDiaryEntries(entries);
    } catch (e) {
      if (e instanceof TrackingDomainError || e instanceof TrackingRepositoryError) {
        setError('Errore durante il caricamento dei dati di tracking.');
      } else {
        setError('Errore interno durante il caricamento dei dati di tracking.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [auth.user, repo]);

  useEffect(() => {
    loadTracking();
  }, [loadTracking]);

  const addCycleLog = useCallback(
    async (input: CreateCycleLogInput) => {
      if (!auth.user) return;
      setIsLoading(true);
      setError(null);
      try {
        const log = await repo.createCycleLog(auth.user.id, input);
        setCycleLogs((prev) => [...prev, log]);
      } catch (e) {
        if (e instanceof TrackingDomainError || e instanceof TrackingRepositoryError) {
          setError('Errore nella creazione del log ciclico.');
        } else {
          setError('Errore interno durante la creazione del log ciclico.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [repo, auth.user]
  );

  const editCycleLog = useCallback(
    async (id: string, patch: UpdateCycleLogInput) => {
      if (!auth.user) return;
      setIsLoading(true);
      setError(null);
      try {
        const updated = await repo.updateCycleLog(auth.user.id, id, patch);
        setCycleLogs((prev) => prev.map((l) => (l.id === id ? updated : l)));
      } catch (e) {
        if (e instanceof TrackingDomainError || e instanceof TrackingRepositoryError) {
          setError('Errore nella modifica del log ciclico.');
        } else {
          setError('Errore interno durante la modifica del log ciclico.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [repo, auth.user]
  );

  const removeCycleLog = useCallback(
    async (id: string) => {
      if (!auth.user) return;
      setIsLoading(true);
      setError(null);
      try {
        await repo.deleteCycleLog(auth.user.id, id);
        setCycleLogs((prev) => prev.filter((l) => l.id !== id));
      } catch (e) {
        if (e instanceof TrackingDomainError || e instanceof TrackingRepositoryError) {
          setError('Errore nella cancellazione del log ciclico.');
        } else {
          setError('Errore interno durante la cancellazione del log ciclico.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [repo, auth.user]
  );

  const addDiaryEntry = useCallback(
    async (input: CreateDiaryEntryInput) => {
      if (!auth.user) return;
      setIsLoading(true);
      setError(null);
      try {
        const entry = await repo.createDiaryEntry(auth.user.id, input);
        setDiaryEntries((prev) => [...prev, entry]);
      } catch (e) {
        if (e instanceof TrackingDomainError || e instanceof TrackingRepositoryError) {
          setError('Errore nella creazione della voce del diario.');
        } else {
          setError('Errore interno durante la creazione della voce del diario.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [repo, auth.user]
  );

  const editDiaryEntry = useCallback(
    async (id: string, patch: UpdateDiaryEntryInput) => {
      if (!auth.user) return;
      setIsLoading(true);
      setError(null);
      try {
        const updated = await repo.updateDiaryEntry(auth.user.id, id, patch);
        setDiaryEntries((prev) => prev.map((e) => (e.id === id ? updated : e)));
      } catch (e) {
        if (e instanceof TrackingDomainError || e instanceof TrackingRepositoryError) {
          setError('Errore nella modifica della voce del diario.');
        } else {
          setError('Errore interno durante la modifica della voce del diario.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [repo, auth.user]
  );

  const removeDiaryEntry = useCallback(
    async (id: string) => {
      if (!auth.user) return;
      setIsLoading(true);
      setError(null);
      try {
        await repo.deleteDiaryEntry(auth.user.id, id);
        setDiaryEntries((prev) => prev.filter((e) => e.id !== id));
      } catch (e) {
        if (e instanceof TrackingDomainError || e instanceof TrackingRepositoryError) {
          setError('Errore nella cancellazione della voce del diario.');
        } else {
          setError('Errore interno durante la cancellazione della voce del diario.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [repo, auth.user]
  );

  const refreshTracking = useCallback(async () => {
    if (!auth.user) return;
    await loadTracking();
  }, [loadTracking]);

  const value = useMemo<TrackingContextValue>(() => ({
    cycleLogs,
    diaryEntries,
    isLoading,
    error,
    addCycleLog,
    editCycleLog,
    removeCycleLog,
    addDiaryEntry,
    editDiaryEntry,
    removeDiaryEntry,
    refreshTracking
  }), [cycleLogs, diaryEntries, isLoading, error, addCycleLog, editCycleLog, removeCycleLog, addDiaryEntry, editDiaryEntry, removeDiaryEntry, refreshTracking]);

  return <TrackingContext.Provider value={value}>{children}</TrackingContext.Provider>;
}

export function useTracking() {
  const ctx = useContext(TrackingContext);
  if (!ctx) throw new Error('useTracking must be used within TrackingProvider');
  return ctx;
}
