import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTracking } from '@/features/tracking/TrackingContext';
import { useGoals } from '@/features/goals/GoalsContext';
import { getPhaseAlignedGoals, countGentleCheckIns } from '@/domain/goals/goalEngine';

import { PhaseOverviewCard } from '@/components/cycle/PhaseOverviewCard';
import {
  DEFAULT_CYCLE_LENGTH,
  DEFAULT_PERIOD_LENGTH,
  addDaysToIsoDate,
  calculateCycleSnapshot,
  createCircleProjection,
  formatUtcMsToIsoDate,
} from '@/domain/cycle/cycleEngine';
import type { SharingVisibility } from '@/domain/cycle/types';
import { useAuth } from '@/features/auth/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase/client';

function getTodayIsoDate(): string {
  return formatUtcMsToIsoDate(Date.now());
}

export default function HomeScreen() {
  const { status, profile } = useAuth();
  const [todayIso] = useState<string>(getTodayIsoDate);
  // Derive last period start date from tracking logs or fallback to default
  const { cycleLogs, addCycleLog } = useTracking();

  const { goals: allGoals, checkIns, toggleCheckInForDate } = useGoals();
  // Compute goals aligned to current phase after snapshot is available
const alignedGoals = useMemo(() => getPhaseAlignedGoals(allGoals, snapshot?.phase ?? 'follicular'), [allGoals, snapshot?.phase]);

const lastPeriodStartDate = cycleLogs.length ? cycleLogs[cycleLogs.length-1].startDate : addDaysToIsoDate(todayIso, -7);
  const [previewVisibility, setPreviewVisibility] = useState<SharingVisibility | null>(null);
  const [dayOffset, setDayOffset] = useState<number>(0);

  const cycleLength = profile?.defaultCycleLength ?? DEFAULT_CYCLE_LENGTH;
  const periodLength = profile?.defaultPeriodLength ?? DEFAULT_PERIOD_LENGTH;
  const visibility: SharingVisibility =
    previewVisibility ?? profile?.defaultVisibility ?? 'private';

  const referenceDate = useMemo(
    () => addDaysToIsoDate(todayIso, dayOffset),
    [todayIso, dayOffset]
  );

  const snapshot = useMemo(
    () =>
      calculateCycleSnapshot(
        {
          lastPeriodStartDate,
          cycleLength,
          periodLength,
        },
        referenceDate
      ),
    [cycleLength, lastPeriodStartDate, periodLength, referenceDate]
  );

  const circleProjection = useMemo(
    () => createCircleProjection(snapshot, visibility, 'need_empathy'),
    [snapshot, visibility]
  );

  const supabaseReady = isSupabaseConfigured();

  const handleToggleVisibility = () => {
    setPreviewVisibility(visibility === 'private' ? 'circles_only' : 'private');
  };

  const handleShiftDay = (delta: number) => {
    setDayOffset((prev) => Math.max(-7, prev + delta));
  };

  const handleResetToday = () => {
    // Reset simulation to default state
    setDayOffset(0);
    setPreviewVisibility(null);
  };

  const handleAddCycle = async () => {
    if (!addCycleLog) return;
    const today = getTodayIsoDate();
    try {
      await addCycleLog({ startDate: today });
    } catch (e) {
      // error handled in context
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-stone-50">
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          gap: 16,
          maxWidth: 680,
          width: '100%',
          alignSelf: 'center',
        }}
      >
        <View className="gap-1">
          <Text className="text-xs font-semibold uppercase tracking-widest text-rose-700">
            Oggi · Privacy by Design
          </Text>
<View className="flex-row items-center mb-4">
            <Text className="text-2xl font-bold text-charcoal mr-2">{profile?.displayName ? `Ciao ${profile.displayName}, il tuo ritmo di oggi` : 'Il tuo ritmo di oggi'}</Text>
            <View className="bg-subtle-surface border border-warm-border rounded-full px-gutter-md py-gutter-xs">
            <Text className="text-sm text-charcoal">{referenceDate}</Text>
          </View>
        </View>
          <Text className="text-sm text-stone-600">
            Dati sensibili privati di default. Puoi esplorare le fasi del ciclo e verificare cosa verrebbe condiviso con le tue cerchie.
          </Text>
        </View>

<PhaseOverviewCard
            snapshot={snapshot}
            visibility={visibility}
            onToggleVisibility={handleToggleVisibility}
          />

        {/* Intenzioni per questa fase */}
        <View className="rounded-2xl border border-stone-200 bg-white p-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500">Intenzioni per questa fase</Text>
          {alignedGoals.map((goal) => {
            const isActive = goal.isActive;
            const recommended = goal.isRecommendedForPhase;
            if (!isActive || !recommended) return null;
            const hasCheckInToday = checkIns.some((ci) => ci.goalId === goal.id && ci.date === todayIso);
            const count = countGentleCheckIns(goal.id, checkIns);
            return (
              <View key={goal.id} className="border-b border-stone-100 py-2">
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm font-medium">{goal.title}</Text>
                  <Pressable
                    onPress={() => toggleCheckInForDate(goal.id, todayIso)}
                    className="rounded-full border border-stone-300 px-2 py-0.5"
                  >
                    <Text className="text-xs">{hasCheckInToday ? 'Fatto oggi' : 'Segna fatto oggi'}</Text>
                  </Pressable>
                </View>
                <Text className="text-sm text-stone-600 mt-1">{count} momento{count !== 1 ? 'i' : ''} dedicato</Text>
              </View>
            );
          })}
        </View>

        <View className="rounded-2xl border border-stone-200 bg-white p-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Simulatore Fasi (Locale)
          </Text>
          <Text className="mt-1 text-xs text-stone-600">
            Data simulata: {referenceDate} · Prossimo ciclo stimato: {snapshot.nextPeriodStartDate}
          </Text>
          <View className="mt-3 flex-row flex-wrap gap-2">
          <Pressable
            testID="add-cycle-button"
            onPress={handleAddCycle}
            className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2"
          >
            <Text className="text-xs font-semibold text-stone-800">Aggiungi ciclo</Text>
          </Pressable>
            <Pressable
              testID="prev-day-button"
              onPress={() => handleShiftDay(-1)}
              className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2"
            >
              <Text className="text-xs font-semibold text-stone-800">-1 giorno</Text>
            </Pressable>
            <Pressable
              testID="next-day-button"
              onPress={() => handleShiftDay(1)}
              className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2"
            >
              <Text className="text-xs font-semibold text-stone-800">+1 giorno</Text>
            </Pressable>
            <Pressable
              testID="next-phase-button"
              onPress={() => handleShiftDay(5)}
              className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2"
            >
              <Text className="text-xs font-semibold text-stone-800">+5 giorni</Text>
            </Pressable>
            <Pressable
              testID="reset-today-button"
              onPress={handleResetToday}
              className="rounded-xl border border-stone-200 bg-white px-3 py-2"
            >
              <Text className="text-xs font-medium text-stone-600">Reset</Text>
            </Pressable>
          </View>
        </View>

        <View className="rounded-2xl border border-stone-200 bg-white p-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Proiezione Social (Zero Dati Clinici)
          </Text>
          <Text testID="projection-preview" className="mt-2 text-sm text-stone-700">
            {circleProjection
              ? `Le tue cerchie vedono solo: fase "${circleProjection.phase}" (nessuna data o nota privata).`
              : 'Nessun dato condiviso: la proiezione verso le cerchie è null.'}
          </Text>
          <Text className="mt-2 text-xs text-stone-500">
            Profilo: {status === 'authenticated' ? 'Autenticato e configurato' : 'Ospite locale (apri Profilo per registrarti)'} · Backend: {supabaseReady ? 'Supabase attivo' : 'Offline Demo'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
