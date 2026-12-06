import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTracking } from '@/features/tracking/TrackingContext';
import { useAuth } from '@/features/auth/AuthContext';
import { useGoals } from '@/features/goals/GoalsContext';
import { calculateCycleSnapshot, addDaysToIsoDate, formatUtcMsToIsoDate } from '@/domain/cycle/cycleEngine';
import type { SharingVisibility } from '@/domain/cycle/types';
import { PHASE_GOAL_SUGGESTIONS, ENERGY_MATCH_LABELS, GOAL_STATUS_LABELS } from '@/domain/goals/goalsEngine';

const formatDate = (iso: string) => iso.split('T')[0];

export default function GoalsScreen() {
  const { status, profile } = useAuth();
  const [todayIso] = useState<string>(formatUtcMsToIsoDate(Date.now()));
  const { cycleLogs } = useTracking();

  const lastPeriodStartDate = cycleLogs.length ? cycleLogs[cycleLogs.length - 1].startDate : addDaysToIsoDate(todayIso, -7);
  const [previewVisibility, setPreviewVisibility] = useState<SharingVisibility | null>(null);
  const [dayOffset, setDayOffset] = useState<number>(0);

  const cycleLength = profile?.defaultCycleLength ?? 28;
  const periodLength = profile?.defaultPeriodLength ?? 5;
  const visibility: SharingVisibility = previewVisibility ?? profile?.defaultVisibility ?? 'private';

  const referenceDate = addDaysToIsoDate(todayIso, dayOffset);
  const snapshot = calculateCycleSnapshot(
    { lastPeriodStartDate, cycleLength, periodLength },
    referenceDate,
  );
  const currentPhase = snapshot?.phase ?? 'follicular';

  const { goals, addGoal, setGoalStatus, adaptGoalToPhase } = useGoals();

  const [newTitle, setNewTitle] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newPhase, setNewPhase] = useState(currentPhase);
  const [newEnergy, setNewEnergy] = useState<'low' | 'medium' | 'high'>('medium');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <Text style={styles.header}>Goal</Text>
        <Text style={styles.subheader}>Sincronizzazione con le fasi del ciclo</Text>
        <Text style={styles.banner}>Spazio privato · Obiettivi adattabili senza penalità</Text>

        {/* Suggestions */}
        <View style={styles.section} testID="suggestions-section">
          {PHASE_GOAL_SUGGESTIONS[currentPhase].map((s, idx) => (
            <View key={idx} style={styles.suggestionCard}>
              <Text style={styles.suggestionTitle}>{s.title}</Text>
              <Text style={styles.suggestionNote}>{s.note}</Text>
              <Text>{ENERGY_MATCH_LABELS[s.energyMatch]}</Text>
              <Pressable
                testID={`adopt-${idx}`}
                onPress={() => addGoal({ title: s.title, note: s.note, phase: s.phase, energyMatch: s.energyMatch })}
                style={styles.button}
              >
                <Text>Adotta suggerimento</Text>
              </Pressable>
            </View>
          ))}
        </View>

        {/* Create goal form */}
        <View style={styles.section} testID="create-form">
          <TextInput placeholder="Titolo" value={newTitle} onChangeText={setNewTitle} style={styles.input} />
          <TextInput placeholder="Nota (opzionale)" value={newNote} onChangeText={setNewNote} style={styles.input} />
          <TextInput placeholder="Fase (menstrual|follicular|ovulatory|luteal)" value={newPhase as string} onChangeText={setNewPhase} style={styles.input} />
          <TextInput placeholder="Energia (low|medium|high)" value={newEnergy} onChangeText={(v)=>setNewEnergy(v as any)} style={styles.input} />
          <Pressable
            testID="create-goal"
            onPress={() => {
              if (!newTitle.trim()) return;
              addGoal({ title: newTitle, note: newNote, phase: newPhase as any, energyMatch: newEnergy });
              setNewTitle(''); setNewNote('');
            }}
            style={styles.button}
          >
            <Text>Crea obiettivo</Text>
          </Pressable>
        </View>

        {/* Goals list */}
        <View style={styles.section} testID="goals-list">
          {goals.map((g) => (
            <View key={g.id} style={styles.goalCard} testID={`goal-${g.id}`}>
              <Text style={styles.goalTitle}>{g.title}</Text>
              {g.status && <Text>{GOAL_STATUS_LABELS[g.status]}</Text>}
              {g.energyMatch && <Text>{ENERGY_MATCH_LABELS[g.energyMatch]}</Text>}
              {g.adaptedMessage ? <Text>{g.adaptedMessage}</Text> : null}

              <View style={styles.buttonRow}>
                <Pressable testID={`pause-${g.id}`} onPress={() => setGoalStatus(g.id, 'paused_gently')} style={styles.smallButton}>
                  <Text>Rimanda con cura</Text>
                </Pressable>
                <Pressable testID={`complete-${g.id}`} onPress={() => setGoalStatus(g.id, 'completed')} style={styles.smallButton}>
                  <Text>Completa</Text>
                </Pressable>
                <Pressable testID={`adapt-${g.id}`} onPress={() => adaptGoalToPhase(g.id, currentPhase)} style={styles.smallButton}>
                  <Text>Adatta alla fase attuale</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F5' },
  scrollContent: { padding: 20, gap: 16, maxWidth: 680, width: '100%', alignSelf: 'center' },
  header: { fontSize: 28, fontWeight: '700', color: '#1F2421', marginBottom: 4 },
  subheader: { fontSize: 18, color: '#5E7A6A', marginBottom: 8 },
  banner: { backgroundColor: '#FFEDE9', padding: 10, borderRadius: 12, textAlign: 'center' },
  section: { marginTop: 20 },
  suggestionCard: { backgroundColor: '#FFFFFF', padding: 12, borderRadius: 12, marginBottom: 8 },
  suggestionTitle: { fontWeight: '700' },
  suggestionNote: { color: '#5E7A6A' },
  button: { backgroundColor: '#ECF2EC', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  input: { borderWidth: 1, borderColor: '#CCC', borderRadius: 4, padding: 8, marginVertical: 4 },
  goalCard: { backgroundColor: '#FFFFFF', padding: 12, borderRadius: 12, marginBottom: 8 },
  goalTitle: { fontWeight: '700' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  smallButton: { backgroundColor: '#ECF2EC', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 }
});
