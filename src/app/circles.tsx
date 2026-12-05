import { useState } from 'react';
import {
    Pressable,
    ScrollView,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';

import { useCircles } from '@/features/circles/CirclesContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CirclesScreen() {
  const {
    circles,
    policiesByCircleId,
    error,
    createCircle,
    joinCircleByCode,
    updatePolicy,
    leaveOrDeleteCircle,
    getPreviewForCircle,
  } = useCircles();

  const [modeCreate, setModeCreate] = useState(true);
  const [inputValue, setInputValue] = useState('');

  const placeholderText = modeCreate ? 'Nome della cerchia' : 'Codice invito';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FAF8F5' }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: 36,
          gap: 20,
          width: '100%',
          maxWidth: 440,
          alignSelf: 'center',
        }}
      >
        {/* Header Stitch */}
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text
              style={{
                fontSize: 28,
                lineHeight: 34,
                fontWeight: '700',
                color: '#1F2421',
              }}
            >
              Cerchie
            </Text>
            <Text style={{ fontSize: 18, color: '#5E7A6A' }}>🔒</Text>
          </View>
          <View
            style={{
              alignSelf: 'flex-start',
              backgroundColor: '#ECF2EC',
              borderRadius: 9999,
              paddingHorizontal: 12,
              paddingVertical: 5,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                lineHeight: 16,
                fontWeight: '500',
                color: '#1B3629',
              }}
            >
              Condivisione selettiva · Zero note private
            </Text>
          </View>
        </View>

        {/* Error Banner */}
        {error ? (
          <View
            style={{
              backgroundColor: '#FFEDE9',
              borderColor: '#D96B52',
              borderWidth: 1,
              borderRadius: 16,
              padding: 12,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '600', color: '#611203' }}>
              {error}
            </Text>
          </View>
        ) : null}

        {/* Card 1 – Create or Join */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderColor: '#EAE4DC',
            borderWidth: 1,
            borderRadius: 24,
            padding: 20,
            gap: 14,
          }}
        >
          {/* Segmented Switcher */}
          <View
            style={{
              backgroundColor: '#FAF8F5',
              borderColor: '#EAE4DC',
              borderWidth: 1,
              borderRadius: 9999,
              padding: 4,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <Pressable
              onPress={() => setModeCreate(true)}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 6,
                backgroundColor: modeCreate ? '#FFFFFF' : 'transparent',
                borderRadius: 9999,
                borderWidth: modeCreate ? 1 : 0,
                borderColor: '#EAE4DC',
              }}
            >
              <Text
                style={{
                  color: modeCreate ? '#1F2421' : '#59605B',
                  fontWeight: '600',
                }}
              >
                Crea cerchia
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setModeCreate(false)}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 6,
                backgroundColor: !modeCreate ? '#FFFFFF' : 'transparent',
                borderRadius: 9999,
                borderWidth: !modeCreate ? 1 : 0,
                borderColor: '#EAE4DC',
              }}
            >
              <Text
                style={{
                  color: !modeCreate ? '#1F2421' : '#59605B',
                  fontWeight: '600',
                }}
              >
                Unisciti con codice
              </Text>
            </Pressable>
          </View>

          {/* Input */}
          <TextInput
            value={inputValue}
            onChangeText={setInputValue}
            placeholder={placeholderText}
            placeholderTextColor="#59605B"
            style={{
              backgroundColor: '#FAF8F5',
              borderColor: '#EAE4DC',
              borderWidth: 1,
              borderRadius: 16,
              paddingHorizontal: 14,
              paddingVertical: 11,
            }}
          />

          {/* Primary Button */}
          <Pressable
            onPress={() => {
              if (modeCreate) createCircle(inputValue);
              else joinCircleByCode(inputValue);
            }}
            disabled={!inputValue.trim()}
            style={{
              backgroundColor: '#5E7A6A',
              borderRadius: 9999,
              paddingVertical: 13,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#FFFFFF' }}>
              {modeCreate ? 'Crea cerchia' : 'Unisciti'}
            </Text>
          </Pressable>
        </View>

        {/* Section 2 – Your Circles */}
        <View style={{ gap: 12 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 4,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#1F2421' }}>
              Le tue cerchie
            </Text>
            <Text style={{ fontSize: 12, color: '#59605B' }}>
              {circles.length} gruppi
            </Text>
          </View>

          {circles.map((circle) => {
            const policy = policiesByCircleId.get(circle.id);
            const preview = getPreviewForCircle(circle.id);

            return (
              <View
                key={circle.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#EAE4DC',
                  borderWidth: 1,
                  borderRadius: 24,
                  padding: 20,
                  gap: 14,
                }}
              >
                {/* Header */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: '600',
                      color: '#1F2421',
                    }}
                  >
                    {circle.name}
                  </Text>
                  <View
                    style={{
                      backgroundColor: '#F2F0ED',
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 9999,
                    }}
                  >
                    <Text style={{ color: '#59605B' }}>
                      {circle.memberCount}
                    </Text>
                  </View>
                </View>

                {/* Code chip */}
                <View
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                >
                  <Text style={{ fontSize: 12, color: '#59605B' }}>
                    Codice invito
                  </Text>
                  <View
                    style={{
                      backgroundColor: '#FAF8F5',
                      borderColor: '#EAE4DC',
                      borderWidth: 1,
                      borderRadius: 9999,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                    }}
                  >
                    <Text style={{ fontFamily: 'monospace' }}>
                      {circle.inviteCode}
                    </Text>
                  </View>
                </View>

                {/* Master Switch */}
                {policy && (
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Text>
                      {policy.enabled
                        ? 'Condivisione attiva'
                        : 'In pausa / Privato'}
                    </Text>
                    <Switch
                      value={policy.enabled}
                      onValueChange={(val) =>
                        updatePolicy(circle.id, { enabled: val })
                      }
                      trackColor={{ false: '#EAE4DC', true: '#5E7A6A' }}
                    />
                  </View>
                )}

                {/* Granular Panel */}
                {policy && policy.enabled && (
                  <View
                    style={{
                      backgroundColor: '#FAF8F5',
                      borderColor: '#EAE4DC',
                      borderWidth: 1,
                      borderRadius: 16,
                      padding: 14,
                      gap: 12,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Text>Fase attuale del ciclo</Text>
                      <Switch
                        value={policy.sharePhase}
                        onValueChange={(val) =>
                          updatePolicy(circle.id, { sharePhase: val })
                        }
                        trackColor={{ false: '#EAE4DC', true: '#5E7A6A' }}
                      />
                    </View>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Text>Giorno del ciclo</Text>
                      <Switch
                        value={policy.shareCycleDay}
                        onValueChange={(val) =>
                          updatePolicy(circle.id, { shareCycleDay: val })
                        }
                        trackColor={{ false: '#EAE4DC', true: '#5E7A6A' }}
                      />
                    </View>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Text>Stato di supporto / Energia</Text>
                      <Switch
                        value={policy.shareSupportEnergy}
                        onValueChange={(val) =>
                          updatePolicy(circle.id, { shareSupportEnergy: val })
                        }
                        trackColor={{ false: '#EAE4DC', true: '#5E7A6A' }}
                      />
                    </View>
                  </View>
                )}

                {/* Live Preview */}
                {policy && (
                  <View
                    style={{
                      borderStyle: 'dashed',
                      borderColor: '#EAE4DC',
                      borderWidth: 1,
                      borderRadius: 14,
                      padding: 12,
                    }}
                  >
                    {!preview?.isVisible ? (
                      <Text style={{ fontSize: 12, color: '#59605B' }}>
                        Anteprima: Nessun dato visibile (attiva la cerchia e
                        imposta la privacy su Cerchie nel Profilo)
                      </Text>
                    ) : (
                      <View
                        style={{
                          flexDirection: 'row',
                          flexWrap: 'wrap',
                          gap: 6,
                        }}
                      >
                        {preview.phaseLabelIt ? (
                          <Text style={{ fontSize: 12, color: '#1F2421' }}>
                            {preview.phaseLabelIt}
                          </Text>
                        ) : null}
                        {preview.dayInCycle != null &&
                        preview.cycleLength != null ? (
                          <Text style={{ fontSize: 12, color: '#1F2421' }}>
                            Giorno {preview.dayInCycle} di {preview.cycleLength}
                          </Text>
                        ) : null}
                        {preview.energyProfileIt ? (
                          <Text style={{ fontSize: 12, color: '#59605B' }}>
                            {preview.energyProfileIt}
                          </Text>
                        ) : null}
                      </View>
                    )}
                  </View>
                )}

                {/* Footer */}
                <View style={{ gap: 6 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: '#59605B',
                      textAlign: 'center',
                    }}
                  >
                    Diario, sintomi e flusso restano sempre esclusi.
                  </Text>
                  <Pressable
                    onPress={() => leaveOrDeleteCircle(circle.id)}
                    style={{ alignSelf: 'flex-end' }}
                  >
                    <Text style={{ color: '#BA1A1A', fontWeight: '600' }}>
                      Esci / Elimina
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}