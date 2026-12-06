import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import type { WellnessGoal, GoalCheckIn } from '@/domain/goals/types';
import { validateGoalTitle } from '@/domain/goals/goalEngine';
import type { GoalCategory, CyclePhase } from '@/domain/goals/types';
import { InMemoryGoalsRepository } from './goalsRepository';

export interface GoalsContextValue {
  goals: WellnessGoal[];
  checkIns: GoalCheckIn[];
  isLoading: boolean;
  feedbackMessage: string | null;
  errorMessage: string | null;
  addGoal(input: { title: string; category: GoalCategory; preferredPhases: CyclePhase[] }): Promise<boolean>;
  toggleGoalActive(goalId: string, isActive: boolean): Promise<void>;
  removeGoal(goalId: string): Promise<void>;
  toggleCheckInForDate(goalId: string, date: string): Promise<void>;
}

const GoalsContext = createContext<GoalsContextValue | null>(null);

export interface GoalsProviderProps {
  children: React.ReactNode;
  repository?: any; // typed as any to allow optional custom repo
}

export function GoalsProvider({ children, repository }: GoalsProviderProps) {
  const auth = useAuth();
  const repo = useMemo(() => repository ?? new InMemoryGoalsRepository(), []);
  const [goals, setGoals] = useState<WellnessGoal[]>([]);
  const [checkIns, setCheckIns] = useState<GoalCheckIn[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!auth.user) {
      setGoals([]);
      setCheckIns([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const [loadedGoals, loadedCheckIns] = await Promise.all([
        repo.listGoals(auth.user.id),
        repo.listCheckIns(auth.user.id),
      ]);
      setGoals(loadedGoals.map((g) => ({ ...g })));
      setCheckIns(loadedCheckIns.map((c) => ({ ...c })));
    } catch (e) {
      setErrorMessage('Errore caricamento obiettivi');
    } finally {
      setIsLoading(false);
    }
  }, [auth.user, repo]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addGoal = useCallback(async ({ title, category, preferredPhases }: { title: string; category: GoalCategory; preferredPhases: CyclePhase[] }) => {
    if (!auth.user) return false;
    const validation = validateGoalTitle(title);
    if (!validation.valid) {
      setErrorMessage(validation.error ?? 'Titolo non valido');
      return false;
    }
    try {
      const newGoal = await repo.createGoal({ userId: auth.user.id, title: validation.normalizedTitle!, category, preferredPhases });
      setGoals((prev) => [...prev, { ...newGoal }]);
      setFeedbackMessage('Obiettivo aggiunto');
      return true;
    } catch (e) {
      setErrorMessage('Errore creazione obiettivo');
      return false;
    }
  }, [auth.user, repo]);

  const toggleGoalActive = useCallback(async (goalId: string, isActive: boolean) => {
    if (!auth.user) return;
    try {
      const updated = await repo.toggleGoalActive(auth.user.id, goalId, isActive);
      setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...updated } : g)));
    } catch (e) {
      setErrorMessage('Errore aggiornamento stato obiettivo');
    }
  }, [auth.user, repo]);

  const removeGoal = useCallback(async (goalId: string) => {
    if (!auth.user) return;
    try {
      await repo.deleteGoal(auth.user.id, goalId);
      setGoals((prev) => prev.filter((g) => g.id !== goalId));
      setFeedbackMessage('Obiettivo rimosso');
    } catch (e) {
      setErrorMessage('Errore eliminazione obiettivo');
    }
  }, [auth.user, repo]);

  const toggleCheckInForDate = useCallback(async (goalId: string, date: string) => {
    if (!auth.user) return;
    try {
      const { completed } = await repo.toggleGoalCheckInForDate(auth.user.id, goalId, date);
      setCheckIns((prev) => {
        if (completed) {
          const newCheckIn: GoalCheckIn = { id: crypto.randomUUID(), goalId, userId: auth.user!.id, date };
          return [...prev, newCheckIn];
        }
        return prev.filter((c) => !(c.goalId === goalId && c.date === date));
      });
    } catch (e) {
      setErrorMessage('Errore check‑in');
    }
  }, [auth.user, repo]);

  const value = useMemo(() => ({
    goals,
    checkIns,
    isLoading,
    feedbackMessage,
    errorMessage,
    addGoal,
    toggleGoalActive,
    removeGoal,
    toggleCheckInForDate,
  }), [goals, checkIns, isLoading, feedbackMessage, errorMessage, addGoal, toggleGoalActive, removeGoal, toggleCheckInForDate]);

  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals() {
  const ctx = React.useContext(GoalsContext);
  if (!ctx) throw new Error('useGoals must be used within GoalsProvider');
  return ctx;
}
