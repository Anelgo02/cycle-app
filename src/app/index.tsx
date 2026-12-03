import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PhaseOverviewCard } from '@/components/cycle/PhaseOverviewCard';
import {
  addDaysToIsoDate,
  calculateCycleSnapshot,
  createCircleProjection,
  formatUtcMsToIsoDate,
} from '@/domain/cycle/cycleEngine';
import type { SharingVisibility } from '@/domain/cycle/types';
import { isSupabaseConfigured } from '@/lib/supabase/client';

const DEFAULT_CYCLE_LENGTH = 28;
const DEFAULT_PERIOD_LENGTH = 5;

function getTodayIsoDate(): string {
  return formatUtcMsToIsoDate(Date.now());
}

export default function HomeScreen() {
  const [todayIso] = useState<string>(getTodayIsoDate);
  const [lastPeriodStartDate, setLastPeriodStartDate] = useState<string>(() =>
    addDaysToIsoDate(todayIso, -7)
  );
  const [visibility, setVisibility] = useState<SharingVisibility>('private');
  const [dayOffset, setDayOffset] = useState<number>(0);

  const referenceDate = useMemo(
    () => addDaysToIsoDate(todayIso, dayOffset),
    [todayIso, dayOffset]
  );

  const snapshot = useMemo(
    () =>
      calculateCycleSnapshot(
        {
          lastPeriodStartDate,
          cycleLength: DEFAULT_CYCLE_LENGTH,
          periodLength: DEFAULT_PERIOD_LENGTH,
        },
        referenceDate
      ),
    [lastPeriodStartDate, referenceDate]
  );

  const circleProjection = useMemo(
    () => createCircleProjection(snapshot, visibility, 'need_empathy'),
    [snapshot, visibility]
  );

  const supabaseReady = isSupabaseConfigured();

  const handleToggleVisibility = () => {
    setVisibility((prev) => (prev === 'private' ? 'circles_only' : 'private'));
  };

  const handleShiftDay = (delta: number) => {
    setDayOffset((prev) => Math.max(-7, prev + delta));
  };

  const handleResetToday = () => {
    setLastPeriodStartDate(addDaysToIsoDate(todayIso, -7));
    setDayOffset(0);
    setVisibility('private');
  };

  return (
    <SafeAreaView className="flex-1 bg-stone-50">
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 16, maxWidth: 680, width: '100%', alignSelf: 'center' }}
      >
        <View className="gap-1">
          <Text className="text-xs font-semibold uppercase tracking-widest text-rose-700">
            Slice 0 · Fondamenta &amp; Privacy by Design
          </Text>
          <Text className="text-2xl font-bold text-stone-900">
            Il tuo ritmo di oggi
          </Text>
          <Text className="text-sm text-stone-600">
            Dati sensibili privati di default. Puoi esplorare le fasi del ciclo e verificare cosa verrebbe condiviso con le tue cerchie.
          </Text>
        </View>

        <PhaseOverviewCard
          snapshot={snapshot}
          visibility={visibility}
          onToggleVisibility={handleToggleVisibility}
        />

        <View className="rounded-2xl border border-stone-200 bg-white p-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Simulatore Fasi (Locale)
          </Text>
          <Text className="mt-1 text-xs text-stone-600">
            Data simulata: {referenceDate} · Prossimo ciclo stimato: {snapshot.nextPeriodStartDate}
          </Text>
          <View className="mt-3 flex-row flex-wrap gap-2">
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
            Backend Supabase: {supabaseReady ? 'Configurato (env pubbliche presenti)' : 'Offline / in attesa di configurazione env'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
