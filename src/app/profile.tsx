import React, { useState } from 'react';
import { ActivityIndicator, Button, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGoals } from '@/features/goals/GoalsContext';
import type { GoalCategory, CyclePhase } from '@/domain/goals/types';

import { AuthForm } from '@/components/auth/AuthForm';
import { PrivacyOnboardingForm } from '@/components/auth/PrivacyOnboardingForm';
import { PrivacyProfileCard } from '@/components/auth/PrivacyProfileCard';
import { useAuth } from '@/features/auth/AuthContext';

export default function ProfileScreen() {
  const { goals, addGoal, toggleGoalActive, removeGoal } = useGoals();
  const [newGoalTitle, setNewGoalTitle] = React.useState('');
  const [newGoalCategory, setNewGoalCategory] = React.useState<GoalCategory>('energia');
  const [newGoalPhases, setNewGoalPhases] = React.useState<CyclePhase[]>([]);

  const {
    status,
    mode,
    user,
    profile,
    busy,
    errorMessage,
    infoMessage,
    signIn,
    signUp,
    signOut,
    completeOnboarding,
    updateProfile,
    resetAllToPrivate,
  } = useAuth();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FAF8F5' }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: 36,
          gap: 20,
          maxWidth: 440,
          width: '100%',
          alignSelf: 'center',
        }}
      >
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 28, lineHeight: 34, fontWeight: '700', color: '#1F2421' }}>
              Profilo
            </Text>
            <Text style={{ fontSize: 18, color: '#5E7A6A' }}>⚙</Text>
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
              Privacy-first · Controllo completo dei tuoi dati
            </Text>
          </View>
        </View>

        {status === 'loading' ? (
          <View testID="profile-loading" style={{ alignItems: 'center', paddingVertical: 40 }}>
            <ActivityIndicator size="small" color="#5E7A6A" />
            <Text style={{ marginTop: 8, fontSize: 12, color: '#59605B' }}>
              Caricamento sessione...
            </Text>
          </View>
        ) : null}

        {status === 'signed_out' ? (
          <AuthForm
            mode={mode}
            busy={busy}
            errorMessage={errorMessage}
            infoMessage={infoMessage}
            onSignIn={signIn}
            onSignUp={signUp}
          />
        ) : null}

        {status === 'onboarding_required' ? (
          <PrivacyOnboardingForm
            busy={busy}
            errorMessage={errorMessage}
            onComplete={completeOnboarding}
            onSignOut={signOut}
          />
        ) : null}

        {status === 'authenticated' && user && profile ? (
          <View>
            {/* Private Goals Section */}
            <Text style={{ fontSize: 20, fontWeight: '600', marginTop: 24 }}>I miei Goal (Privati)</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginVertical: 8 }}>
              <Text style={{ fontSize: 12, color: '#5E7A6A' }}>Privato · Solo per te</Text>
            </View>
            {/* Form to add goal */}
            <View style={{ flexDirection:'row', gap:8, marginVertical:4 }}>
              <TextInput
                placeholder="Es. 15 minuti di lettura serale..."
                value={newGoalTitle}
                onChangeText={setNewGoalTitle}
                style={{ borderWidth:1,borderColor:'#ccc',borderRadius:4,paddingHorizontal:8,flexGrow:1 }}
              />
            </View>
          <PrivacyProfileCard
            user={user}
            profile={profile}
            busy={busy}
            errorMessage={errorMessage}
            infoMessage={infoMessage}
            onUpdateProfile={updateProfile}
            onResetAllToPrivate={resetAllToPrivate}
            onSignOut={signOut}
          />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}