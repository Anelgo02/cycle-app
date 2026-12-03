import React from 'react';
import { Pressable, Switch, Text, View } from 'react-native';

import type { AuthSessionUser, ProfileUpdateInput, UserProfile } from '@/domain/profile/types';

export interface PrivacyProfileCardProps {
  user: AuthSessionUser;
  profile: UserProfile;
  busy: boolean;
  errorMessage: string | null;
  infoMessage: string | null;
  onUpdateProfile: (patch: ProfileUpdateInput) => Promise<void>;
  onResetAllToPrivate: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function PrivacyProfileCard({
  user,
  profile,
  busy,
  errorMessage,
  infoMessage,
  onUpdateProfile,
  onResetAllToPrivate,
  onSignOut,
}: PrivacyProfileCardProps) {
  const circlesEnabled = profile.defaultVisibility === 'circles_only';

  return (
    <View
      testID="privacy-profile-card"
      className="w-full rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
    >
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1">
          <Text className="text-lg font-bold text-stone-900">
            {profile.displayName || 'Spazio Privato'}
          </Text>
          <Text className="text-xs text-stone-500">
            {user.email ?? 'Account locale'} · Ciclo {profile.defaultCycleLength}gg / Flusso {profile.defaultPeriodLength}gg
          </Text>
        </View>
        <View className="rounded-full bg-stone-100 px-3 py-1">
          <Text className="text-xs font-semibold text-stone-700">
            {circlesEnabled || profile.communityOptIn ? 'Opt-in attivo' : 'Tutto Privato'}
          </Text>
        </View>
      </View>

      <View className="mt-5 gap-3">
        <View className="flex-row items-center justify-between gap-3 rounded-2xl border border-stone-200 p-3.5">
          <View className="flex-1">
            <Text className="text-sm font-semibold text-stone-900">
              Condivisione con Cerchie ristrette
            </Text>
            <Text className="mt-0.5 text-xs text-stone-600">
              Mostra solo la tua fase corrente alle amiche invitate (mai date o diario).
            </Text>
          </View>
          <Switch
            testID="privacy-circles-switch"
            disabled={busy}
            value={circlesEnabled}
            onValueChange={(enabled) =>
              void onUpdateProfile({
                defaultVisibility: enabled ? 'circles_only' : 'private',
              })
            }
          />
        </View>

        <View className="flex-row items-center justify-between gap-3 rounded-2xl border border-stone-200 p-3.5">
          <View className="flex-1">
            <Text className="text-sm font-semibold text-stone-900">
              Community anonima per fase
            </Text>
            <Text className="mt-0.5 text-xs text-stone-600">
              Partecipa in modo anonimo senza esporre il tuo profilo reale o metriche tossiche.
            </Text>
          </View>
          <Switch
            testID="privacy-community-switch"
            disabled={busy}
            value={profile.communityOptIn}
            onValueChange={(enabled) =>
              void onUpdateProfile({ communityOptIn: enabled })
            }
          />
        </View>
      </View>

      {errorMessage ? (
        <Text testID="profile-error-text" className="mt-3 text-xs font-medium text-rose-700">
          {errorMessage}
        </Text>
      ) : null}

      {infoMessage ? (
        <Text testID="profile-info-text" className="mt-3 text-xs font-medium text-emerald-700">
          {infoMessage}
        </Text>
      ) : null}

      <View className="mt-5 gap-2">
        <Pressable
          testID="reset-all-private-button"
          disabled={busy}
          onPress={() => void onResetAllToPrivate()}
          accessibilityRole="button"
          className="items-center rounded-2xl border border-stone-300 bg-stone-50 py-2.5"
        >
          <Text className="text-xs font-semibold text-stone-800">
            Torna tutto Privato in un tap
          </Text>
        </Pressable>

        <Pressable
          testID="profile-signout-button"
          disabled={busy}
          onPress={() => void onSignOut()}
          accessibilityRole="button"
          className="items-center rounded-2xl py-2.5"
        >
          <Text className="text-xs font-semibold text-rose-700">Esci dall’account</Text>
        </Pressable>
      </View>
    </View>
  );
}
