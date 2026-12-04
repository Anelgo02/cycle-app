import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTracking } from '@/features/tracking/TrackingContext';
import { FlowIntensity, DiaryMood } from '@/domain/tracking/types';

export default function DiaryScreen() {
  const {
    addCycleLog,
    removeCycleLog,
    addDiaryEntry,
    removeDiaryEntry,
    cycleLogs,
    diaryEntries,
    isLoading
  } = useTracking();

  // State for new cycle log form
  const [cycleStartDate, setCycleStartDate] = useState('');
  const [cycleEndDate, setCycleEndDate] = useState('');
  const [flowIntensity, setFlowIntensity] = useState<FlowIntensity | null>(null);
  const [cycleNote, setCycleNote] = useState('');

  // State for new diary entry form
  const [entryDate, setEntryDate] = useState('');
  const [mood, setMood] = useState<DiaryMood | null>(null);
  const [symptoms, setSymptoms] = useState<string>(''); // comma separated
  const [reflection, setReflection] = useState('');

  const handleAddCycleLog = async () => {
    if (!cycleStartDate) return;
    try {
      await addCycleLog({
        startDate: cycleStartDate,
        endDate: cycleEndDate || undefined,
        flowIntensity: flowIntensity ?? null,
        notes: cycleNote
      });
      setCycleStartDate('');
      setCycleEndDate('');
      setFlowIntensity(null);
      setCycleNote('');
    } catch (e) {
      // ignore, error handled in context
    }
  };

  const handleAddDiaryEntry = async () => {
    if (!entryDate) return;
    try {
      await addDiaryEntry({
        entryDate: entryDate,
        mood: mood ?? null,
        symptoms: symptoms.split(',').map(s => s.trim()).filter(Boolean),
        content: reflection
      });
      setEntryDate('');
      setMood(null);
      setSymptoms('');
      setReflection('');
    } catch (e) {
      // ignore
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-stone-50">
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 16, maxWidth: 680, width: '100%', alignSelf: 'center' }}
      >
        {/* Banner */}
        <View className="bg-orange-500 rounded-lg p-4">
          <Text className="text-white font-semibold">Spazio strettamente privato — visibile solo a te</Text>
        </View>

        {/* Registro Ciclo Form */}
        <View className="rounded-2xl border border-stone-200 bg-white p-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500">Registro Ciclo</Text>
          <TextInput
            value={cycleStartDate}
            onChangeText={setCycleStartDate}
            placeholder="Data inizio (YYYY-MM-DD)"
            className="border border-stone-300 rounded p-2 mt-2"
          />
          <TextInput
            value={cycleEndDate}
            onChangeText={setCycleEndDate}
            placeholder="Data fine (opzionale)"
            className="border border-stone-300 rounded p-2 mt-2"
          />
          <TextInput
            value={flowIntensity ?? ''}
            onChangeText={val => setFlowIntensity(val as any)}
            placeholder="Intensità flusso (numero)"
            keyboardType="numeric"
            className="border border-stone-300 rounded p-2 mt-2"
          />
          <TextInput
            value={cycleNote}
            onChangeText={setCycleNote}
            placeholder="Note"
            multiline
            className="border border-stone-300 rounded p-2 mt-2 h-20"
          />
          <Pressable
            onPress={handleAddCycleLog}
            disabled={isLoading}
            className="bg-blue-500 rounded py-2 mt-3"
          >
            <Text className="text-white text-center">Aggiungi Log</Text>
          </Pressable>
        </View>

        {/* Lista Cycle Logs */}
        {cycleLogs.map(log => (
          <View key={log.id} className="flex-row items-center justify-between border-b border-stone-200 py-2">
            <Text>{log.startDate}</Text>
            <Pressable onPress={() => removeCycleLog(log.id)} disabled={isLoading}>
              <Text className="text-red-500">Elimina</Text>
            </Pressable>
          </View>
        ))}

        {/* Diario & Sintomi Form */}
        <View className="rounded-2xl border border-stone-200 bg-white p-4 mt-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500">Diario & Sintomi</Text>
          <TextInput
            value={entryDate}
            onChangeText={setEntryDate}
            placeholder="Data (YYYY-MM-DD)"
            className="border border-stone-300 rounded p-2 mt-2"
          />
          <TextInput
            value={mood ?? ''}
            onChangeText={val => setMood(val as any)}
            placeholder="Umore / Mood"
            className="border border-stone-300 rounded p-2 mt-2"
          />
          <TextInput
            value={symptoms}
            onChangeText={setSymptoms}
            placeholder="Tag sintomi (comma)"
            className="border border-stone-300 rounded p-2 mt-2"
          />
          <TextInput
            value={reflection}
            onChangeText={setReflection}
            placeholder="Riflessione"
            multiline
            className="border border-stone-300 rounded p-2 mt-2 h-20"
          />
          <Pressable
            onPress={handleAddDiaryEntry}
            disabled={isLoading}
            className="bg-green-500 rounded py-2 mt-3"
          >
            <Text className="text-white text-center">Aggiungi Voce</Text>
          </Pressable>
        </View>

        {/* Lista Diary Entries */}
        {diaryEntries.map(entry => (
          <View key={entry.id} className="flex-row items-start justify-between border-b border-stone-200 py-2">
            <View className="flex-1 pr-4">
              <Text className="font-semibold">{entry.entryDate}</Text>
              <Text>{entry.mood}</Text>
              <Text>{entry.symptoms.join(', ')}</Text>
              <Text className="italic">{entry.content}</Text>
            </View>
            <Pressable onPress={() => removeDiaryEntry(entry.id)} disabled={isLoading}>
              <Text className="text-red-500">Elimina</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
