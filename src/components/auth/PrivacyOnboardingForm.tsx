import React, { useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';

import type { OnboardingInput } from '@/domain/profile/types';

export interface PrivacyOnboardingFormProps {
  busy: boolean;
  errorMessage: string | null;
  onComplete: (input: OnboardingInput) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function PrivacyOnboardingForm({
  busy,
  errorMessage,
  onComplete,
  onSignOut,
}: PrivacyOnboardingFormProps) {
  const [displayName, setDisplayName] = useState('');
  const [cycleLengthText, setCycleLengthText] = useState('28');
  const [periodLengthText, setPeriodLengthText] = useState('5');
  const [healthDataAccepted, setHealthDataAccepted] = useState(false);

  const handleSubmit = () => {
    const parsedCycle = Number.parseInt(cycleLengthText, 10);
    const parsedPeriod = Number.parseInt(periodLengthText, 10);

    void onComplete({
      displayName,
      defaultCycleLength: Number.isNaN(parsedCycle) ? 0 : parsedCycle,
      defaultPeriodLength: Number.isNaN(parsedPeriod) ? 0 : parsedPeriod,
      healthDataAccepted,
      defaultVisibility: 'private',
      communityOptIn: false,
    });
  };

  return (
    <View
      testID="privacy-onboarding-form"
      className="w-full rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
    >
      <Text className="text-xs font-semibold uppercase tracking-widest text-rose-700">
        Configurazione Iniziale · Privacy First
      </Text>
      <Text className="mt-1 text-xl font-bold text-stone-900">
        Imposta il tuo profilo privato
      </Text>
      <Text className="mt-1 text-xs leading-5 text-stone-600">
        Puoi usare anche solo un soprannome. Tutto nasce privato: deciderai tu se e cosa condividere.
      </Text>

      <View className="mt-4 gap-3">
        <View>
          <Text className="mb-1 text-xs font-medium text-stone-700">
            Nome o soprannome (facoltativo)
          </Text>
          <TextInput
            testID="onboarding-name-input"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Es. Luna"
            className="rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900"
          />
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Text className="mb-1 text-xs font-medium text-stone-700">
              Ciclo medio (giorni)
            </Text>
            <TextInput
              testID="onboarding-cycle-length-input"
              value={cycleLengthText}
              onChangeText={setCycleLengthText}
              keyboardType="number-pad"
              className="rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900"
            />
          </View>
          <View className="flex-1">
            <Text className="mb-1 text-xs font-medium text-stone-700">
              Flusso medio (giorni)
            </Text>
            <TextInput
              testID="onboarding-period-length-input"
              value={periodLengthText}
              onChangeText={setPeriodLengthText}
              keyboardType="number-pad"
              className="rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900"
            />
          </View>
        </View>
      </View>

      <View className="mt-4 rounded-2xl bg-stone-50 p-3.5">
        <Text className="text-xs font-semibold text-stone-800">
          Impostazioni Privacy di Default
        </Text>
        <Text className="mt-1 text-xs text-stone-600">
          • Cerchie ristrette: Privato (solo tu){'\n'}
          • Community anonima: Disattivata{'\n'}
          • Diario e note cliniche: Mai condivisibili
        </Text>
      </View>

      <View className="mt-4 flex-row items-center justify-between gap-3 rounded-2xl border border-stone-200 p-3.5">
        <View className="flex-1">
          <Text className="text-xs font-semibold text-stone-900">
            Consenso dati personali sul ciclo
          </Text>
          <Text className="mt-0.5 text-xs text-stone-600">
            Acconsento al salvataggio privato dei miei dati sul ciclo per calcolare fasi e goal.
          </Text>
        </View>
        <Switch
          testID="onboarding-consent-switch"
          value={healthDataAccepted}
          onValueChange={setHealthDataAccepted}
        />
      </View>

      {errorMessage ? (
        <Text testID="onboarding-error-text" className="mt-3 text-xs font-medium text-rose-700">
          {errorMessage}
        </Text>
      ) : null}

      <View className="mt-5 gap-2">
        <Pressable
          testID="onboarding-submit-button"
          disabled={busy}
          onPress={handleSubmit}
          accessibilityRole="button"
          className="items-center rounded-2xl bg-rose-700 py-3"
        >
          <Text className="text-sm font-semibold text-white">
            {busy ? 'Salvataggio...' : 'Completa Profilo Privato'}
          </Text>
        </Pressable>

        <Pressable
          testID="onboarding-signout-button"
          disabled={busy}
          onPress={() => void onSignOut()}
          className="items-center rounded-2xl py-2"
        >
          <Text className="text-xs font-medium text-stone-600">Esci</Text>
        </Pressable>
      </View>
    </View>
  );
}
