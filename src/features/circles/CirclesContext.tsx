import { projectCycleToCircle } from '@/domain/circles/circleProjection';
import type {
  CircleProjectedStatus,
  CircleSharingPolicy,
  TrustedCircle,
} from '@/domain/circles/types';
import { useAuth } from '@/features/auth/AuthContext';
import { useTracking } from '@/features/tracking/TrackingContext';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { InMemoryCirclesRepository } from './circlesRepository';

export interface CirclesContextValue {
  circles: TrustedCircle[];
  policiesByCircleId: Map<string, CircleSharingPolicy>;
  isLoading: boolean;
  error: string | null;
  createCircle: (name: string) => Promise<void>;
  joinCircleByCode: (code: string) => Promise<void>;
  updatePolicy: (
    circleId: string,
    patch: Partial<CircleSharingPolicy>
  ) => Promise<void>;
  leaveOrDeleteCircle: (circleId: string) => Promise<void>;
  getPreviewForCircle: (circleId: string) => CircleProjectedStatus | null;
}

const CirclesContext = createContext<CirclesContextValue | null>(null);

export function CirclesProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const tracking = useTracking() as ReturnType<typeof useTracking> & {
    snapshot?: any;
  };
  const repo = useMemo(() => new InMemoryCirclesRepository(), []);
  const [circles, setCircles] = useState<TrustedCircle[]>([]);
  const [policiesByCircleId, setPolicies] = useState(
    new Map<string, CircleSharingPolicy>()
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadInitial = useCallback(async () => {
    if (!auth.user) return;
    setIsLoading(true);
    try {
      const allCircles = repo.listCircles();
      setCircles(allCircles);
      const map = new Map<string, CircleSharingPolicy>();
      for (const c of allCircles) {
        map.set(c.id, {
          circleId: c.id,
          enabled: false,
          sharePhase: true,
          shareCycleDay: false,
          shareSupportEnergy: true,
        });
      }
      setPolicies(map);
    } catch {
      setError('Errore caricamento cerchie');
    } finally {
      setIsLoading(false);
    }
  }, [auth.user, repo]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const createCircle = useCallback(
    async (name: string) => {
      if (!auth.user) return;
      setError(null);
      try {
        const circle = repo.createCircle(auth.user.id, name);
        setCircles((prev) => [...prev, circle]);
        setPolicies((prev) => {
          const m = new Map(prev);
          m.set(circle.id, {
            circleId: circle.id,
            enabled: false,
            sharePhase: true,
            shareCycleDay: false,
            shareSupportEnergy: true,
          });
          return m;
        });
      } catch (e) {
        setError(
          e instanceof Error ? e.message : 'Errore creazione cerchia'
        );
      }
    },
    [auth.user, repo]
  );

  const joinCircleByCode = useCallback(
    async (code: string) => {
      if (!auth.user) return;
      setError(null);
      try {
        const circle = repo.getCircleByCode(code);
        if (!circle) throw new Error('Cerchia non trovata');
        setCircles((prev) => [...prev, circle]);
        setPolicies((prev) => {
          const m = new Map(prev);
          m.set(circle.id, {
            circleId: circle.id,
            enabled: false,
            sharePhase: true,
            shareCycleDay: false,
            shareSupportEnergy: true,
          });
          return m;
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Errore join cerchia');
      }
    },
    [auth.user, repo]
  );

  const updatePolicy = useCallback(
    async (circleId: string, patch: Partial<CircleSharingPolicy>) => {
      try {
        setPolicies((prev) => {
          const m = new Map(prev);
          const existing = m.get(circleId);
          if (!existing) return prev;
          m.set(circleId, { ...existing, ...patch });
          return m;
        });
      } catch {
        setError('Errore aggiornamento policy');
      }
    },
    []
  );

  const leaveOrDeleteCircle = useCallback(
    async (circleId: string) => {
      if (!auth.user) return;
      try {
        setCircles((prev) => prev.filter((c) => c.id !== circleId));
        setPolicies((prev) => {
          const m = new Map(prev);
          m.delete(circleId);
          return m;
        });
      } catch {
        setError('Errore cancellazione cerchia');
      }
    },
    [auth.user]
  );

  const getPreviewForCircle = useCallback(
    (circleId: string) => {
      const policy = policiesByCircleId.get(circleId);
      if (!policy || !auth.profile) return null;

      const snapshot = tracking.snapshot ?? {
        phase: 'menstrual' as const,
        dayInCycle: 1,
        cycleLength: auth.profile.defaultCycleLength,
        daysUntilNextPeriod: Math.max(0, auth.profile.defaultCycleLength - 1),
        isPredicted: false,
        confidence: 'medium' as const,
      };

      return projectCycleToCircle({ profile: auth.profile, snapshot, policy });
    },
    [policiesByCircleId, auth.profile, tracking.snapshot]
  );

  const value = useMemo(
    () => ({
      circles,
      policiesByCircleId,
      isLoading,
      error,
      createCircle,
      joinCircleByCode,
      updatePolicy,
      leaveOrDeleteCircle,
      getPreviewForCircle,
    }),
    [
      circles,
      policiesByCircleId,
      isLoading,
      error,
      createCircle,
      joinCircleByCode,
      updatePolicy,
      leaveOrDeleteCircle,
      getPreviewForCircle,
    ]
  );

  return (
    <CirclesContext.Provider value={value}>{children}</CirclesContext.Provider>
  );
}

export function useCircles() {
  const ctx = useContext(CirclesContext);
  if (!ctx) throw new Error('useCircles must be used within CirclesProvider');
  return ctx;
}