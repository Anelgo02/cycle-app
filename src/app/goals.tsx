import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addDaysToIsoDate, calculateCycleSnapshot, DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH } from '@/domain/cycle/cycleEngine';
import type { CyclePhase } from '@/domain/cycle/types';
import {
  ENERGY_MATCH_LABELS,
  GOAL_STATUS_LABELS,
  PHASE_GOAL_SUGGESTIONS,
} from '@/domain/goals/goalsEngine';
import type { EnergyMatch } from '@/domain/goals/types';
import { useAuth } from '@/features/auth/AuthContext';
import { useGoals } from '@/features/goals/GoalsContext';
import { useTracking } from '@/features/tracking/TrackingContext';

const PHASE_ORDER: CyclePhase[] = ['menstrual', 'follicular', 'ovulatory', 'luteal'];

const PHASE_LABELS: Record<CyclePhase, { label: string; shortLabel: string }> = {
  menstrual: { label: 'Fase Mestruale', shortLabel: 'Mestruale' },
  follicular: { label: 'Fase Follicolare', shortLabel: 'Follicolare' },
  ovulatory: { label: 'Fase Ovulatoria', shortLabel: 'Ovulatoria' },
  luteal: { label: 'Fase Luteale', shortLabel: 'Luteale' },
};

const ENERGY_ORDER: EnergyMatch[] = ['low', 'medium', 'high'];

export default function GoalsScreen() {
  const { profile } = useAuth();
  const { cycleLogs } = useTracking();
  const {
    goals,
    feedbackMessage,
    errorMessage,
    addGoal,
    setGoalStatus,
    adaptGoalToPhase,
    removeGoal,
  } = useGoals();

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

const currentPhase: CyclePhase = useMemo(() => {
    const rawLastStart =
      cycleLogs.length > 0
        ? (cycleLogs[cycleLogs.length - 1] as { startDate?: string; periodStartDate?: string }).startDate ??
          (cycleLogs[cycleLogs.length - 1] as { periodStartDate?: string }).periodStartDate
        : undefined;

    const lastStart = rawLastStart || addDaysToIsoDate(todayIso, -7);

    const snapshot = calculateCycleSnapshot({
        lastPeriodStartDate: lastStart,
        cycleLength: profile?.defaultCycleLength ?? DEFAULT_CYCLE_LENGTH,
        periodLength: profile?.defaultPeriodLength ?? DEFAULT_PERIOD_LENGTH
      }
    ,
    todayIso);
    return snapshot.phase;
  }, [cycleLogs, profile?.defaultCycleLength, profile?.defaultPeriodLength, todayIso]);

  const [phaseFilter, setPhaseFilter] = useState<CyclePhase | 'all'>('all');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [goalPhase, setGoalPhase] = useState<CyclePhase>(currentPhase);
  const [energyMatch, setEnergyMatch] = useState<EnergyMatch>('low');
  const [localError, setLocalError] = useState<string | null>(null);

  const visibleGoals = useMemo(() => {
    if (phaseFilter === 'all') return goals;
    return goals.filter((g) => g.phase === phaseFilter);
  }, [goals, phaseFilter]);

  const currentPhaseSuggestions = PHASE_GOAL_SUGGESTIONS[currentPhase];

  async function handleCreateGoal() {
    setLocalError(null);
    const created = await addGoal({
      title,
      note,
      phase: goalPhase,
      energyMatch,
    });
    if (!created) {
      setLocalError('Inserisci un titolo di almeno 3 caratteri per il tuo obiettivo.');
      return;
    }
    setTitle('');
    setNote('');
  }

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F5]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 20 }}
      >
        {/* Header */}
        <View className="gap-2 border-b border-[#E7E3E1] pb-4">
          <Text className="text-xs font-medium text-[#575154]">
            Zero streak punitive · Adattati a: {PHASE_LABELS[currentPhase].label}
          </Text>
          <Text className="text-2xl font-semibold text-[#1F1C1E]">
            Obiettivi sincronizzati con le fasi
          </Text>
          <Text className="text-sm leading-5 text-[#575154]">
            Scegli intenzioni realistiche per il tuo livello di energia e
            rimandale con serenità quando il ritmo cambia.
          </Text>

          {/* Privacy Badge */}
          <View className="mt-1 self-start flex-row items-center gap-1.5 rounded-full bg-[#EFECEB] px-3 py-1">
            <Ionicons name="lock-closed-outline" size={13} color="#575154" />
            <Text className="text-xs font-medium text-[#575154]">
              Spazio privato · Obiettivi adattabili senza penalità
            </Text>
          </View>
        </View>

        {/* Feedback Banner */}
        {(feedbackMessage || errorMessage || localError) && (
          <View
            className={`rounded-xl border p-3.5 ${
              errorMessage || localError
                ? 'border-[#E8B4C0] bg-[#FDF2F5]'
                : 'border-[#CFE3DC] bg-[#EEF5F2]'
            }`}
          >
            <Text
              className={`text-xs font-medium ${
                errorMessage || localError ? 'text-[#9F2B47]' : 'text-[#25594B]'
              }`}
            >
              {localError ?? errorMessage ?? feedbackMessage}
            </Text>
          </View>
        )}

        {/* Phase Filter Bar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6 }}
        >
          <Pressable
            onPress={() => setPhaseFilter('all')}
            className={`rounded-lg px-3.5 py-2 ${
              phaseFilter === 'all'
                ? 'bg-[#7E2E4E]'
                : 'border border-[#E7E3E1] bg-white'
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                phaseFilter === 'all' ? 'text-white' : 'text-[#575154]'
              }`}
            >
              Tutte
            </Text>
          </Pressable>

          {PHASE_ORDER.map((phase) => {
            const selected = phaseFilter === phase;
            return (
              <Pressable
                key={phase}
                onPress={() => setPhaseFilter(phase)}
                className={`rounded-lg px-3.5 py-2 ${
                  selected
                    ? 'bg-[#7E2E4E]'
                    : 'border border-[#E7E3E1] bg-white'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    selected ? 'text-white' : 'text-[#575154]'
                  }`}
                >
                  {PHASE_LABELS[phase].shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Goals List */}
        <View testID="goals-list" className="gap-3.5">
          {visibleGoals.length === 0 ? (
            <View className="rounded-2xl border border-[#E7E3E1] bg-white p-6">
              <Text className="text-center text-sm text-[#575154]">
                Nessun obiettivo in questa fase. Puoi aggiungerne uno dai
                suggerimenti qui sotto.
              </Text>
            </View>
          ) : (
            visibleGoals.map((goal) => {
              const isCompleted = goal.status === 'completed';
              return (
                <View
                  key={goal.id}
                  testID={`goal-${goal.id}`}
                  className="gap-3 rounded-2xl border border-[#E7E3E1] bg-white p-4"
                >
                  {/* Meta row */}
                  <View className="flex-row flex-wrap items-center justify-between gap-2">
                    <Text className="text-xs text-[#575154]">
                      {PHASE_LABELS[goal.phase].label} ·{' '}
                      {ENERGY_MATCH_LABELS[goal.energyMatch]} ·{' '}
                      <Text className="font-semibold text-[#1F1C1E]">
                        {GOAL_STATUS_LABELS[goal.status]}
                      </Text>
                    </Text>

                    <Pressable
                      onPress={() => removeGoal(goal.id)}
                      hitSlop={8}
                      accessibilityLabel={`Elimina ${goal.title}`}
                    >
                      <Ionicons name="trash-outline" size={16} color="#8C8387" />
                    </Pressable>
                  </View>

                  {/* Title & Note */}
                  <View className="gap-1">
                    <Text
                      className={`text-base font-semibold ${
                        isCompleted
                          ? 'line-through text-[#6E676A]'
                          : 'text-[#1F1C1E]'
                      }`}
                    >
                      {goal.title}
                    </Text>
                    {goal.note ? (
                      <Text className="text-sm text-[#575154]">{goal.note}</Text>
                    ) : null}
                    {goal.adaptedMessage ? (
                      <Text className="pt-1 text-xs font-medium text-[#4B3D63]">
                        {goal.adaptedMessage}
                      </Text>
                    ) : null}
                  </View>

                  {/* Non-punitive actions */}
                  <View className="flex-row flex-wrap gap-2 border-t border-[#EFECEB] pt-3">
                    {goal.status !== 'completed' && (
                      <Pressable
                        testID={`complete-${goal.id}`}
                        onPress={() => setGoalStatus(goal.id, 'completed')}
                        className="flex-row items-center gap-1.5 rounded-lg bg-[#EEF5F2] px-3 py-2"
                      >
                        <Ionicons
                          name="checkmark-outline"
                          size={15}
                          color="#25594B"
                        />
                        <Text className="text-xs font-semibold text-[#25594B]">
                          Completa con cura
                        </Text>
                      </Pressable>
                    )}

                    {goal.status === 'active' && (
                      <Pressable
                        testID={`pause-${goal.id}`}
                        onPress={() => setGoalStatus(goal.id, 'paused_gently')}
                        className="flex-row items-center gap-1.5 rounded-lg border border-[#D8D3D0] px-3 py-2"
                      >
                        <Ionicons name="pause-outline" size={14} color="#3E393B" />
                        <Text className="text-xs font-medium text-[#3E393B]">
                          Rimanda gentilmente
                        </Text>
                      </Pressable>
                    )}

                    {goal.status !== 'active' && (
                      <Pressable
                        testID={`resume-${goal.id}`}
                        onPress={() => setGoalStatus(goal.id, 'active')}
                        className="flex-row items-center gap-1.5 rounded-lg border border-[#D8D3D0] px-3 py-2"
                      >
                        <Ionicons
                          name="refresh-outline"
                          size={14}
                          color="#3E393B"
                        />
                        <Text className="text-xs font-medium text-[#3E393B]">
                          Riprendi
                        </Text>
                      </Pressable>
                    )}

                    <Pressable
                      testID={`adapt-${goal.id}`}
                      onPress={() => adaptGoalToPhase(goal.id, currentPhase)}
                      className="flex-row items-center gap-1.5 rounded-lg bg-[#F8EFF2] px-3 py-2"
                    >
                      <Ionicons name="sync-outline" size={14} color="#7E2E4E" />
                      <Text className="text-xs font-medium text-[#7E2E4E]">
                        Adatta alla fase attuale
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Suggestions for current phase */}
        <View
          testID="suggestions-section"
          className="gap-3.5 rounded-2xl border border-[#E7E3E1] bg-white p-5"
        >
          <Text className="text-lg font-semibold text-[#1F1C1E]">
            Suggeriti per la tua {PHASE_LABELS[currentPhase].label}
          </Text>

          {currentPhaseSuggestions.map((s, idx) => (
            <View
              key={s.title}
              className="gap-2 border-t border-[#EFECEB] pt-3 first:border-t-0 first:pt-0"
            >
              <Text className="text-sm font-semibold text-[#1F1C1E]">
                {s.title}
              </Text>
              <Text className="text-xs leading-4 text-[#575154]">{s.note}</Text>
              <Text className="text-xs font-medium text-[#7E2E4E]">
                {ENERGY_MATCH_LABELS[s.energyMatch]}
              </Text>

              <Pressable
                testID={`adopt-${idx}`}
                onPress={() =>
                  addGoal({
                    title: s.title,
                    note: s.note,
                    phase: s.phase,
                    energyMatch: s.energyMatch,
                  })
                }
                className="mt-1 self-start flex-row items-center gap-1.5 rounded-lg border border-[#D8D3D0] px-3 py-2"
              >
                <Ionicons name="add-outline" size={15} color="#7E2E4E" />
                <Text className="text-xs font-semibold text-[#7E2E4E]">
                  Aggiungi questo obiettivo
                </Text>
              </Pressable>
            </View>
          ))}
        </View>

        {/* Custom Goal Form */}
        <View
          testID="create-form"
          className="gap-3.5 rounded-2xl border border-[#E7E3E1] bg-white p-5"
        >
          <Text className="text-lg font-semibold text-[#1F1C1E]">
            Crea un obiettivo su misura
          </Text>

          <View className="gap-1.5">
            <Text className="text-xs font-medium text-[#575154]">Intenzione</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Es. Passeggiata lenta di 15 minuti"
              placeholderTextColor="#9A9195"
              className="rounded-lg border border-[#D8D3D0] bg-white px-3.5 py-2.5 text-sm text-[#1F1C1E]"
            />
          </View>

          <View className="gap-1.5">
            <Text className="text-xs font-medium text-[#575154]">
              Nota gentile (opzionale)
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Es. Anche 5 minuti bastano"
              placeholderTextColor="#9A9195"
              className="rounded-lg border border-[#D8D3D0] bg-white px-3.5 py-2.5 text-sm text-[#1F1C1E]"
            />
          </View>

          {/* Phase selector */}
          <View className="gap-1.5">
            <Text className="text-xs font-medium text-[#575154]">
              Fase associata
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {PHASE_ORDER.map((p) => {
                const selected = goalPhase === p;
                return (
                  <Pressable
                    key={p}
                    onPress={() => setGoalPhase(p)}
                    className={`rounded-lg px-3 py-1.5 ${
                      selected
                        ? 'bg-[#7E2E4E]'
                        : 'border border-[#D8D3D0] bg-white'
                    }`}
                  >
                    <Text
                      className={`text-xs font-medium ${
                        selected ? 'text-white' : 'text-[#3E393B]'
                      }`}
                    >
                      {PHASE_LABELS[p].shortLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Energy selector */}
          <View className="gap-1.5">
            <Text className="text-xs font-medium text-[#575154]">
              Energia richiesta
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {ENERGY_ORDER.map((e) => {
                const selected = energyMatch === e;
                return (
                  <Pressable
                    key={e}
                    onPress={() => setEnergyMatch(e)}
                    className={`rounded-lg px-3 py-1.5 ${
                      selected
                        ? 'bg-[#25594B]'
                        : 'border border-[#D8D3D0] bg-white'
                    }`}
                  >
                    <Text
                      className={`text-xs font-medium ${
                        selected ? 'text-white' : 'text-[#3E393B]'
                      }`}
                    >
                      {ENERGY_MATCH_LABELS[e]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            testID="create-goal"
            onPress={handleCreateGoal}
            className="mt-1 items-center rounded-lg bg-[#7E2E4E] py-3"
          >
            <Text className="text-sm font-semibold text-white">
              Aggiungi obiettivo
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}