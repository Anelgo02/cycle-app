import { useState } from 'react';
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
      style={{
        width: '100%',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#EAE4DC',
        backgroundColor: '#FFFFFF',
        padding: 20,
      }}
    >
      {/* Badge & Header */}
      <View
        style={{
          alignSelf: 'flex-start',
          backgroundColor: '#ECF2EC',
          borderRadius: 9999,
          paddingHorizontal: 10,
          paddingVertical: 4,
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontWeight: '600',
            color: '#1B3629',
            letterSpacing: 0.4,
          }}
        >
          Configurazione Iniziale · Privacy First
        </Text>
      </View>

      <Text
        style={{
          fontSize: 20,
          lineHeight: 26,
          fontWeight: '600',
          color: '#1F2421',
        }}
      >
        Imposta il tuo profilo privato
      </Text>
      <Text
        style={{
          marginTop: 6,
          fontSize: 13,
          lineHeight: 19,
          color: '#59605B',
        }}
      >
        Puoi usare anche solo un soprannome. Tutto nasce privato: deciderai tu se e cosa condividere.
      </Text>

      {/* Inputs */}
      <View style={{ marginTop: 16, gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
            Nome o soprannome (facoltativo)
          </Text>
          <TextInput
            testID="onboarding-name-input"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Es. Luna"
            placeholderTextColor="#59605B"
            style={{
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#EAE4DC',
              backgroundColor: '#FAF8F5',
              paddingHorizontal: 14,
              paddingVertical: 11,
              fontSize: 14,
              color: '#1F2421',
            }}
          />
        </View>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
              Ciclo medio (giorni)
            </Text>
            <TextInput
              testID="onboarding-cycle-length-input"
              value={cycleLengthText}
              onChangeText={setCycleLengthText}
              keyboardType="number-pad"
              style={{
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#EAE4DC',
                backgroundColor: '#FAF8F5',
                paddingHorizontal: 14,
                paddingVertical: 11,
                fontSize: 14,
                color: '#1F2421',
              }}
            />
          </View>

          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
              Flusso medio (giorni)
            </Text>
            <TextInput
              testID="onboarding-period-length-input"
              value={periodLengthText}
              onChangeText={setPeriodLengthText}
              keyboardType="number-pad"
              style={{
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#EAE4DC',
                backgroundColor: '#FAF8F5',
                paddingHorizontal: 14,
                paddingVertical: 11,
                fontSize: 14,
                color: '#1F2421',
              }}
            />
          </View>
        </View>
      </View>

      {/* Impostazioni Privacy di Default */}
      <View
        style={{
          marginTop: 16,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: '#EAE4DC',
          backgroundColor: '#FAF8F5',
          padding: 14,
          gap: 4,
        }}
      >
        <Text style={{ fontSize: 13, fontWeight: '600', color: '#1F2421' }}>
          Impostazioni Privacy di Default
        </Text>
        <Text style={{ fontSize: 12, lineHeight: 18, color: '#59605B' }}>
          {'• Cerchie ristrette: Privato (solo tu)\n• Community anonima: Disattivata\n• Diario e note cliniche: Mai condivisibili'}
        </Text>
      </View>

      {/* Consenso esplicito */}
      <View
        style={{
          marginTop: 14,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: healthDataAccepted ? '#5E7A6A' : '#EAE4DC',
          backgroundColor: healthDataAccepted ? '#ECF2EC' : '#FAF8F5',
          padding: 14,
        }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: '#1F2421' }}>
            Consenso dati personali sul ciclo
          </Text>
          <Text style={{ fontSize: 12, lineHeight: 17, color: '#59605B' }}>
            Acconsento al salvataggio privato dei miei dati sul ciclo per calcolare fasi e goal.
          </Text>
        </View>
        <Switch
          testID="onboarding-consent-switch"
          value={healthDataAccepted}
          onValueChange={setHealthDataAccepted}
          trackColor={{ false: '#EAE4DC', true: '#5E7A6A' }}
        />
      </View>

      {/* Error banner */}
      {errorMessage ? (
        <View
          style={{
            marginTop: 14,
            backgroundColor: '#FFEDE9',
            borderWidth: 1,
            borderColor: '#D96B52',
            borderRadius: 16,
            padding: 12,
          }}
        >
          <Text
            testID="onboarding-error-text"
            style={{ color: '#611203', fontSize: 12, fontWeight: '600' }}
          >
            {errorMessage}
          </Text>
        </View>
      ) : null}

      {/* Buttons */}
      <View style={{ marginTop: 20, gap: 10 }}>
        <Pressable
          testID="onboarding-submit-button"
          disabled={busy}
          onPress={handleSubmit}
          accessibilityRole="button"
          style={{
            alignItems: 'center',
            borderRadius: 9999,
            backgroundColor: '#5E7A6A',
            paddingVertical: 14,
            opacity: busy ? 0.6 : 1,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '600', color: '#FFFFFF' }}>
            {busy ? 'Salvataggio...' : 'Completa Profilo Privato'}
          </Text>
        </Pressable>

        <Pressable
          testID="onboarding-signout-button"
          disabled={busy}
          onPress={() => void onSignOut()}
          accessibilityRole="button"
          style={{
            alignItems: 'center',
            borderRadius: 9999,
            backgroundColor: '#F2F0ED',
            borderWidth: 1,
            borderColor: '#EAE4DC',
            paddingVertical: 11,
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: '600', color: '#59605B' }}>
            Esci
          </Text>
        </Pressable>
      </View>
    </View>
  );
}