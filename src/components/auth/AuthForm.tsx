import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

export interface AuthFormProps {
  mode: 'supabase' | 'offline_demo';
  busy: boolean;
  errorMessage: string | null;
  infoMessage: string | null;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
}

export function AuthForm({
  mode,
  busy,
  errorMessage,
  infoMessage,
  onSignIn,
  onSignUp,
}: AuthFormProps) {
  const [intent, setIntent] = useState<'signup' | 'signin'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = () => {
    if (intent === 'signup') {
      void onSignUp(email, password);
    } else {
      void onSignIn(email, password);
    }
  };

  return (
    <View
      testID="auth-form"
      className="w-full rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
    >
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-lg font-bold text-stone-900">
          {intent === 'signup' ? 'Crea il tuo spazio privato' : 'Accedi al tuo spazio'}
        </Text>
        <View className="rounded-full bg-emerald-50 px-2.5 py-1">
          <Text className="text-xs font-semibold text-emerald-800">
            {mode === 'supabase' ? 'Supabase RLS' : 'Demo Locale'}
          </Text>
        </View>
      </View>

      <Text className="mt-1 text-xs leading-5 text-stone-600">
        Nessun dato sul ciclo viene condiviso senza il tuo consenso esplicito.
      </Text>

      <View className="mt-4 flex-row gap-2">
        <Pressable
          testID="auth-mode-signup"
          onPress={() => setIntent('signup')}
          className={`flex-1 rounded-xl border py-2 items-center ${
            intent === 'signup'
              ? 'border-rose-700 bg-rose-50'
              : 'border-stone-200 bg-stone-50'
          }`}
        >
          <Text
            className={`text-xs font-semibold ${
              intent === 'signup' ? 'text-rose-800' : 'text-stone-600'
            }`}
          >
            Registrati
          </Text>
        </Pressable>
        <Pressable
          testID="auth-mode-signin"
          onPress={() => setIntent('signin')}
          className={`flex-1 rounded-xl border py-2 items-center ${
            intent === 'signin'
              ? 'border-rose-700 bg-rose-50'
              : 'border-stone-200 bg-stone-50'
          }`}
        >
          <Text
            className={`text-xs font-semibold ${
              intent === 'signin' ? 'text-rose-800' : 'text-stone-600'
            }`}
          >
            Accedi
          </Text>
        </Pressable>
      </View>

      <View className="mt-4 gap-3">
        <View>
          <Text className="mb-1 text-xs font-medium text-stone-700">Email</Text>
          <TextInput
            testID="auth-email-input"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="nome@esempio.it"
            className="rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900"
          />
        </View>

        <View>
          <Text className="mb-1 text-xs font-medium text-stone-700">
            Password (min. 8 caratteri)
          </Text>
          <TextInput
            testID="auth-password-input"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
            className="rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900"
          />
        </View>
      </View>

      {errorMessage ? (
        <Text testID="auth-error-text" className="mt-3 text-xs font-medium text-rose-700">
          {errorMessage}
        </Text>
      ) : null}

      {infoMessage ? (
        <Text testID="auth-info-text" className="mt-3 text-xs font-medium text-emerald-700">
          {infoMessage}
        </Text>
      ) : null}

      <Pressable
        testID="auth-submit-button"
        disabled={busy}
        onPress={handleSubmit}
        accessibilityRole="button"
        className="mt-5 items-center rounded-2xl bg-rose-700 py-3"
      >
        <Text className="text-sm font-semibold text-white">
          {busy
            ? 'Attendere...'
            : intent === 'signup'
              ? 'Crea account privato'
              : 'Accedi'}
        </Text>
      </Pressable>
    </View>
  );
}
