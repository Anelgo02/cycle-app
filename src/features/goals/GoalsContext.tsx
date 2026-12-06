import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import type { CycleGoal, EnergyMatch, GoalStatus } from '@/domain/goals/types';
import type { CyclePhase } from '@/domain/goals/types';
// Removed validateGoalTitle import
import { InMemoryGoalsRepository } from './goalsRepository';

export interface GoalsContextValue {
  goals: CycleGoal[];
  isLoading: boolean;
  feedbackMessage: string | null;
  errorMessage: string | null;
  addGoal(input: { title: string; note: string; phase: CyclePhase; energyMatch: EnergyMatch }): Promise<boolean>;
  setGoalStatus(goalId: string, nextStatus: GoalStatus): Promise<void>;
  adaptGoalToPhase(goalId: string, currentPhase: CyclePhase): Promise<void>;
  removeGoal(goalId: string): Promise<void>;
}

const GoalsContext = createContext<GoalsContextValue | null>(null);

export interface GoalsProviderProps {
  children: React.ReactNode;
  repository?: any; // typed as any to allow optional custom repo
}

export function GoalsProvider({ children, repository }: GoalsProviderProps) {
  const auth = useAuth();
  const repo = useMemo(() => repository ?? new InMemoryGoalsRepository(), []);
  const [goals, setGoals] = useState<CycleGoal[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!auth.user) {
      setGoals([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const loadedGoals = await repo.listGoals(auth.user.id);
      setGoals(loadedGoals.map((g) => ({ ...g })));
    } catch (e) {
      setErrorMessage('Errore caricamento obiettivi');
    } finally {
      setIsLoading(false);
    }
  }, [auth.user, repo]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addGoal = useCallback(async ({ title, note, phase, energyMatch }: { title: string; note: string; phase: CyclePhase; energyMatch: EnergyMatch }) => {
    if (!auth.user) return false;
    try {
      const newGoal = await repo.createGoal(auth.user.id, { title, note, phase, energyMatch });
      setGoals((prev) => [...prev, { ...newGoal }]);
      setFeedbackMessage('Obiettivo aggiunto');
      return true;
    } catch (err: any) {
      setErrorMessage(err.message);
      return false;
    }
  }, [auth.user, repo]);

  const setGoalStatus = useCallback(async (goalId: string, nextStatus: GoalStatus) => {
    if (!auth.user) return;
    try {
      const updated = await repo.updateGoalStatus(auth.user.id, goalId, nextStatus);
      setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...updated } : g)));
    } catch (e) {
      setErrorMessage('Errore aggiornamento stato obiettivo');
    }
  }, [auth.user, repo]);

  const adaptGoalToPhase = useCallback(async (goalId: string, currentPhase: CyclePhase) => {
    if (!auth.user) return;
    try {
      const updated = await repo.adaptGoalPhase(auth.user.id, goalId, currentPhase);
      setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...updated } : g)));
    } catch (e) {
      setErrorMessage('Errore adattamento obiettivo');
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

  const value = useMemo(() => ({
    goals,
    isLoading,
    feedbackMessage,
    errorMessage,
    addGoal,
    setGoalStatus,
    adaptGoalToPhase,
    removeGoal,
  }), [goals, isLoading, feedbackMessage, errorMessage, addGoal, setGoalStatus, adaptGoalToPhase, removeGoal]);

  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals() {
  const ctx = React.useContext(GoalsContext);
  if (!ctx) throw new Error('useGoals must be used within GoalsProvider');
  return ctx;
}
