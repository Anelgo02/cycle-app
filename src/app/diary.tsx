import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DiaryMood, FlowIntensity } from '@/domain/tracking/types';
import { useTracking } from '@/features/tracking/TrackingContext';

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function shiftIsoDate(isoDate: string, days: number): string {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(isoDate)
    ? new Date(`${isoDate}T12:00:00Z`)
    : new Date();
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

const MOOD_OPTIONS: { label: string; value: DiaryMood; symbol: string }[] = [
  { label: 'Serena', value: 'serene', symbol: '✿' },
  { label: 'Energica', value: 'energetic', symbol: '☀' },
  { label: 'Stanca', value: 'tired', symbol: '☾' },
  { label: 'Sensibile', value: 'sensitive', symbol: '♡' },
  { label: 'Ansiosa', value: 'anxious', symbol: '≈' },
  { label: 'Grata', value: 'grateful', symbol: '❀' },
];

const INTENSITY_OPTIONS: { label: string; value: FlowIntensity }[] = [
  { label: 'Spotting', value: 'spotting' },
  { label: 'Leggero', value: 'light' },
  { label: 'Medio', value: 'medium' },
  { label: 'Intenso', value: 'heavy' },
];

const COMMON_SYMPTOMS = ['Crampi', 'Mal di testa', 'Stanchezza', 'Gonfiore'];

const MOOD_LABEL_MAP: Record<DiaryMood, string> = {
  serene: 'Serena',
  energetic: 'Energica',
  tired: 'Stanca',
  sensitive: 'Sensibile',
  anxious: 'Ansiosa',
  grateful: 'Grata',
};

export default function DiaryScreen() {
  const {
    addCycleLog,
    removeCycleLog,
    addDiaryEntry,
    removeDiaryEntry,
    cycleLogs,
    diaryEntries,
    isLoading,
    error,
  } = useTracking();

  // State for new cycle log form
  const [cycleStartDate, setCycleStartDate] = useState(getTodayIso());
  const [cycleEndDate, setCycleEndDate] = useState('');
  const [flowIntensity, setFlowIntensity] = useState<FlowIntensity | null>('medium');
  const [cycleNote, setCycleNote] = useState('');
  const [cycleFeedback, setCycleFeedback] = useState<string | null>(null);

  // State for new diary entry form
  const [entryDate, setEntryDate] = useState(getTodayIso());
  const [mood, setMood] = useState<DiaryMood | null>('serene');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState('');
  const [reflection, setReflection] = useState('');
  const [diaryFeedback, setDiaryFeedback] = useState<string | null>(null);
  

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((item) => item !== symptom) : [...prev, symptom]
    );
  };

  const handleAddCustomSymptom = () => {
    const trimmed = customSymptom.trim();
    if (!trimmed) return;
    if (!selectedSymptoms.includes(trimmed)) {
      setSelectedSymptoms((prev) => [...prev, trimmed]);
    }
    setCustomSymptom('');
  };

  const handleAddCycleLog = async () => {
    if (!cycleStartDate.trim()) return;
    setCycleFeedback(null);
    try {
      await addCycleLog({
        startDate: cycleStartDate.trim(),
        endDate: cycleEndDate.trim() || undefined,
        flowIntensity: flowIntensity ?? null,
        notes: cycleNote.trim(),
      });
      setCycleEndDate('');
      setCycleNote('');
      setCycleFeedback('Ciclo salvato nel registro privato.');
    } catch {
      // handled by context error state
    }
  };

  const handleAddDiaryEntry = async () => {
    if (!entryDate.trim()) return;
    setDiaryFeedback(null);
    const extraSymptom = customSymptom.trim();
    const finalSymptoms =
      extraSymptom && !selectedSymptoms.includes(extraSymptom)
        ? [...selectedSymptoms, extraSymptom]
        : selectedSymptoms;

    try {
      await addDiaryEntry({
        entryDate: entryDate.trim(),
        mood: mood ?? null,
        symptoms: finalSymptoms,
        content: reflection.trim(),
      });
      setSelectedSymptoms([]);
      setCustomSymptom('');
      setReflection('');
      setDiaryFeedback('Pensiero salvato nel tuo spazio privato.');
    } catch {
      // handled by context error state
    }
  };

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
            <Text style={{ fontSize: 28, lineHeight: 34, fontWeight: '700', color: '#1F2421' }}>
              Diario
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
            <Text style={{ fontSize: 12, lineHeight: 16, fontWeight: '500', color: '#1B3629' }}>
              Spazio strettamente privato · Solo per te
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
            <Text style={{ fontSize: 13, fontWeight: '600', color: '#611203' }}>{error}</Text>
          </View>
        ) : null}

        {/* Card 1 – Registro Ciclo */}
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
          <Text style={{ fontSize: 20, lineHeight: 26, fontWeight: '600', color: '#1F2421' }}>
            Registro Ciclo
          </Text>

          {/* Date selectors + Quick shifts */}
          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
                  Inizio periodo
                </Text>
                <TextInput
                  value={cycleStartDate}
                  onChangeText={setCycleStartDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#59605B"
                  style={{
                    backgroundColor: '#FAF8F5',
                    borderColor: '#EAE4DC',
                    borderWidth: 1,
                    borderRadius: 14,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    fontSize: 13,
                    color: '#1F2421',
                  }}
                />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
                  Fine opzionale
                </Text>
                <TextInput
                  value={cycleEndDate}
                  onChangeText={setCycleEndDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#59605B"
                  style={{
                    backgroundColor: '#FAF8F5',
                    borderColor: '#EAE4DC',
                    borderWidth: 1,
                    borderRadius: 14,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    fontSize: 13,
                    color: '#1F2421',
                  }}
                />
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 6 }}>
              {[
                { label: 'Oggi', action: () => setCycleStartDate(getTodayIso()) },
                { label: '-1g', action: () => setCycleStartDate((d) => shiftIsoDate(d, -1)) },
                { label: '+1g', action: () => setCycleStartDate((d) => shiftIsoDate(d, 1)) },
              ].map((btn) => (
                <Pressable
                  key={btn.label}
                  onPress={btn.action}
                  style={{
                    backgroundColor: '#F2F0ED',
                    borderColor: '#EAE4DC',
                    borderWidth: 1,
                    borderRadius: 9999,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '600', color: '#59605B' }}>
                    {btn.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* 4 Flow Intensity Pills */}
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
              Intensità del flusso
            </Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {INTENSITY_OPTIONS.map((opt) => {
                const isSelected = flowIntensity === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setFlowIntensity(opt.value)}
                    style={{
                      flex: 1,
                      paddingVertical: 9,
                      borderRadius: 9999,
                      borderWidth: 1,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isSelected ? '#D96B52' : '#F2F0ED',
                      borderColor: isSelected ? '#D96B52' : '#EAE4DC',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: isSelected ? '600' : '500',
                        color: isSelected ? '#3D0600' : '#1F2421',
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Note breve */}
          <TextInput
            value={cycleNote}
            onChangeText={setCycleNote}
            placeholder="Aggiungi una nota breve sul ciclo..."
            placeholderTextColor="#59605B"
            style={{
              backgroundColor: '#FAF8F5',
              borderColor: '#EAE4DC',
              borderWidth: 1,
              borderRadius: 14,
              paddingHorizontal: 12,
              paddingVertical: 10,
              fontSize: 13,
              color: '#1F2421',
            }}
          />

          {/* Primary Terracotta Save Button */}
          <Pressable
            onPress={handleAddCycleLog}
            disabled={isLoading}
            style={{
              backgroundColor: '#D96B52',
              borderRadius: 9999,
              paddingVertical: 13,
              alignItems: 'center',
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#3D0600' }}>
              Salva ciclo
            </Text>
          </Pressable>

          {cycleFeedback ? (
            <Text style={{ fontSize: 12, textAlign: 'center', color: '#9F402A' }}>
              {cycleFeedback}
            </Text>
          ) : null}

          {/* Cycle logs compact list */}
          {cycleLogs.length > 0 ? (
            <View style={{ borderTopWidth: 1, borderTopColor: '#EAE4DC', paddingTop: 10, gap: 8 }}>
              {cycleLogs.map((log) => (
                <View
                  key={log.id}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#FAF8F5',
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '500', color: '#1F2421' }}>
                    {log.startDate}
                    {log.endDate ? ` → ${log.endDate}` : ''}
                  </Text>
                  <Pressable onPress={() => removeCycleLog(log.id)} disabled={isLoading}>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: '#BA1A1A' }}>
                      Elimina
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {/* Card 2 – Come ti senti oggi? */}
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
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 20, lineHeight: 26, fontWeight: '600', color: '#1F2421' }}>
              Come ti senti oggi?
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Pressable
                onPress={() => setEntryDate((d) => shiftIsoDate(d, -1))}
                style={{
                  backgroundColor: '#F2F0ED',
                  borderRadius: 9999,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '600', color: '#59605B' }}>-1g</Text>
              </Pressable>
              <TextInput
                value={entryDate}
                onChangeText={setEntryDate}
                placeholder="YYYY-MM-DD"
                style={{
                  backgroundColor: '#FAF8F5',
                  borderColor: '#EAE4DC',
                  borderWidth: 1,
                  borderRadius: 9999,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  fontSize: 12,
                  color: '#1F2421',
                  width: 96,
                  textAlign: 'center',
                }}
              />
              <Pressable
                onPress={() => setEntryDate((d) => shiftIsoDate(d, 1))}
                style={{
                  backgroundColor: '#F2F0ED',
                  borderRadius: 9999,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '600', color: '#59605B' }}>+1g</Text>
              </Pressable>
            </View>
          </View>

          {/* Uniform 2x3 Mood Grid */}
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              rowGap: 8,
            }}
          >
            {MOOD_OPTIONS.map((opt) => {
              const isSelected = mood === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setMood(opt.value)}
                  style={{
                    width: '48.5%',
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    borderRadius: 16,
                    borderWidth: 1,
                    gap: 8,
                    backgroundColor: isSelected ? '#ECF2EC' : '#FAF8F5',
                    borderColor: isSelected ? '#5E7A6A' : '#EAE4DC',
                  }}
                >
                  <Text
                    style={{
                      width: 18,
                      textAlign: 'center',
                      fontSize: 15,
                      color: isSelected ? '#5E7A6A' : '#59605B',
                    }}
                  >
                    {opt.symbol}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: isSelected ? '600' : '500',
                      color: isSelected ? '#1B3629' : '#1F2421',
                    }}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Selectable Symptom Pills */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>Sintomi</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {Array.from(new Set([...COMMON_SYMPTOMS, ...selectedSymptoms])).map((sym) => {
                const active = selectedSymptoms.includes(sym);
                return (
                  <Pressable
                    key={sym}
                    onPress={() => toggleSymptom(sym)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 7,
                      borderRadius: 9999,
                      borderWidth: 1,
                      backgroundColor: active ? '#ECF2EC' : '#F2F0ED',
                      borderColor: active ? '#5E7A6A' : '#EAE4DC',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: active ? '600' : '500',
                        color: active ? '#1B3629' : '#1F2421',
                      }}
                    >
                      {sym}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={customSymptom}
                onChangeText={setCustomSymptom}
                onSubmitEditing={handleAddCustomSymptom}
                placeholder="Altro sintomo..."
                placeholderTextColor="#59605B"
                style={{
                  flex: 1,
                  backgroundColor: '#FAF8F5',
                  borderColor: '#EAE4DC',
                  borderWidth: 1,
                  borderRadius: 9999,
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  fontSize: 12,
                  color: '#1F2421',
                }}
              />
              <Pressable
                onPress={handleAddCustomSymptom}
                style={{
                  backgroundColor: '#FAF8F5',
                  borderColor: '#EAE4DC',
                  borderWidth: 1,
                  borderRadius: 9999,
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '600', color: '#59605B' }}>
                  + Aggiungi
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Reflection textarea */}
          <TextInput
            value={reflection}
            onChangeText={setReflection}
            placeholder="Scrivi un pensiero libero..."
            placeholderTextColor="#59605B"
            multiline
            textAlignVertical="top"
            style={{
              backgroundColor: '#FAF8F5',
              borderColor: '#EAE4DC',
              borderWidth: 1,
              borderRadius: 16,
              padding: 14,
              minHeight: 96,
              fontSize: 15,
              lineHeight: 22,
              color: '#1F2421',
            }}
          />

          {/* Primary Sage-Green Save Button */}
          <Pressable
            onPress={handleAddDiaryEntry}
            disabled={isLoading}
            style={{
              backgroundColor: '#5E7A6A',
              borderRadius: 9999,
              paddingVertical: 13,
              alignItems: 'center',
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#FFFFFF' }}>
              Salva nel diario
            </Text>
          </Pressable>

          {diaryFeedback ? (
            <Text style={{ fontSize: 12, textAlign: 'center', color: '#324C3E' }}>
              {diaryFeedback}
            </Text>
          ) : null}
        </View>

        {/* Section 3 – Voci recenti */}
        <View style={{ gap: 12 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 4,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#1F2421' }}>Voci recenti</Text>
            <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
              {diaryEntries.length} {diaryEntries.length === 1 ? 'nota' : 'note'}
            </Text>
          </View>

          {diaryEntries.map((entry) => (
            <View
              key={entry.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderColor: '#EAE4DC',
                borderWidth: 1,
                borderRadius: 24,
                padding: 20,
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
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
                    {entry.entryDate}
                  </Text>
                  {entry.mood ? (
                    <View
                      style={{
                        backgroundColor: '#ECF2EC',
                        borderRadius: 9999,
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                      }}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '600', color: '#1B3629' }}>
                        {MOOD_LABEL_MAP[entry.mood] ?? entry.mood}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Pressable onPress={() => removeDiaryEntry(entry.id)} disabled={isLoading}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: '#BA1A1A' }}>
                    Elimina
                  </Text>
                </Pressable>
              </View>

              {entry.symptoms.length > 0 ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {entry.symptoms.map((s, idx) => (
                    <View
                      key={`${entry.id}-sym-${idx}`}
                      style={{
                        backgroundColor: '#F2F0ED',
                        borderRadius: 9999,
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                      }}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '500', color: '#1F2421' }}>{s}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {entry.content ? (
                <Text style={{ fontSize: 15, lineHeight: 22, color: '#1F2421' }}>
                  {entry.content}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}