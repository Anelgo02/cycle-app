import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { getPhaseMetadata } from '@/domain/cycle/phaseMetadata';
import type { CycleSnapshot, SharingVisibility } from '@/domain/cycle/types';

export interface PhaseOverviewCardProps {
  snapshot: CycleSnapshot;
  visibility: SharingVisibility;
  onToggleVisibility?: () => void;
}

export function PhaseOverviewCard({
  snapshot,
  visibility,
  onToggleVisibility,
}: PhaseOverviewCardProps) {
  const meta = getPhaseMetadata(snapshot.phase);
  const isPrivate = visibility === 'private';

  return (
    <View
      testID="phase-overview-card"
      className="w-full rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
      style={{ backgroundColor: meta.softBgHex }}
    >
      <View className="flex-row items-center justify-between gap-2">
        <View
          className="rounded-full px-3 py-1"
          style={{ backgroundColor: meta.accentHex }}
        >
          <Text className="text-xs font-semibold tracking-wide text-white">
            {meta.labelIt}
          </Text>
        </View>

        <Text testID="cycle-day-label" className="text-xs font-medium text-stone-600">
          Giorno {snapshot.dayInCycle} di {snapshot.cycleLength}
          {snapshot.isPredicted ? ' · Stimato' : ''}
        </Text>
      </View>

      <Text className="mt-4 text-lg font-semibold text-stone-900">
        {meta.energyProfileIt}
      </Text>

      <View className="mt-3 rounded-2xl bg-white/80 p-3.5">
        <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Ritmo Goal Consigliato
        </Text>
        <Text className="mt-1 text-sm leading-5 text-stone-800">
          {meta.goalGuidanceIt}
        </Text>
      </View>

      <View className="mt-4 flex-row items-center justify-between gap-3 border-t border-stone-200/70 pt-3">
        <View className="flex-1">
          <Text testID="privacy-status-text" className="text-xs font-medium text-stone-700">
            {isPrivate
              ? 'Privacy attiva: visibile solo a te'
              : 'Cerchie: condividi solo la fase corrente'}
          </Text>
        </View>

        {onToggleVisibility ? (
          <Pressable
            testID="toggle-visibility-button"
            onPress={onToggleVisibility}
            accessibilityRole="button"
            className="rounded-full border border-stone-300 bg-white px-3 py-1.5"
          >
            <Text className="text-xs font-semibold text-stone-800">
              {isPrivate ? 'Anteprima Cerchie' : 'Torna Privato'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
