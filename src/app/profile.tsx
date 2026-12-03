import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthForm } from '@/components/auth/AuthForm';
import { PrivacyOnboardingForm } from '@/components/auth/PrivacyOnboardingForm';
import { PrivacyProfileCard } from '@/components/auth/PrivacyProfileCard';
import { useAuth } from '@/features/auth/AuthContext';

export default function ProfileScreen() {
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
    <SafeAreaView className="flex-1 bg-stone-50">
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          gap: 16,
          maxWidth: 680,
          width: '100%',
          alignSelf: 'center',
        }}
      >
        <View className="gap-1">
          <Text className="text-xs font-semibold uppercase tracking-widest text-rose-700">
            Slice 1 · Auth &amp; Profilo Privacy-First
          </Text>
          <Text className="text-2xl font-bold text-stone-900">
            Account e Privacy
          </Text>
          <Text className="text-sm text-stone-600">
            Controlla in ogni momento cosa resta privato e cosa scegli di condividere con le cerchie o nella community anonima.
          </Text>
        </View>

        {status === 'loading' ? (
          <View testID="profile-loading" className="items-center py-10">
            <ActivityIndicator size="small" />
            <Text className="mt-2 text-xs text-stone-500">Caricamento sessione...</Text>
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
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
