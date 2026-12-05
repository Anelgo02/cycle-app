import { useState } from 'react';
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
      style={{
        width: '100%',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#EAE4DC',
        backgroundColor: '#FFFFFF',
        padding: 20,
      }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <Text
          style={{
            flex: 1,
            fontSize: 20,
            lineHeight: 26,
            fontWeight: '600',
            color: '#1F2421',
          }}
        >
          {intent === 'signup'
            ? 'Crea il tuo spazio privato'
            : 'Accedi al tuo spazio'}
        </Text>

        <View
          style={{
            backgroundColor: '#ECF2EC',
            borderRadius: 9999,
            paddingVertical: 4,
            paddingHorizontal: 10,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#1B3629' }}>
            {mode === 'supabase' ? 'Supabase RLS' : 'Demo Locale'}
          </Text>
        </View>
      </View>

      {/* Info sottotitolo */}
      <Text
        style={{
          marginTop: 6,
          fontSize: 13,
          color: '#59605B',
          lineHeight: 19,
        }}
      >
        Nessun dato sul ciclo viene condiviso senza il tuo consenso esplicito.
      </Text>

      {/* Segmented Pill Switcher (Registrati | Accedi) */}
      <View
        style={{
          flexDirection: 'row',
          marginTop: 16,
          backgroundColor: '#FAF8F5',
          borderColor: '#EAE4DC',
          borderWidth: 1,
          borderRadius: 9999,
          padding: 4,
          gap: 4,
        }}
      >
        <Pressable
          testID="auth-mode-signup"
          onPress={() => setIntent('signup')}
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 8,
            borderRadius: 9999,
            backgroundColor: intent === 'signup' ? '#FFFFFF' : 'transparent',
            borderWidth: intent === 'signup' ? 1 : 0,
            borderColor: '#EAE4DC',
          }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: intent === 'signup' ? '600' : '500',
              color: intent === 'signup' ? '#1F2421' : '#59605B',
            }}
          >
            Registrati
          </Text>
        </Pressable>

        <Pressable
          testID="auth-mode-signin"
          onPress={() => setIntent('signin')}
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 8,
            borderRadius: 9999,
            backgroundColor: intent === 'signin' ? '#FFFFFF' : 'transparent',
            borderWidth: intent === 'signin' ? 1 : 0,
            borderColor: '#EAE4DC',
          }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: intent === 'signin' ? '600' : '500',
              color: intent === 'signin' ? '#1F2421' : '#59605B',
            }}
          >
            Accedi
          </Text>
        </Pressable>
      </View>

      {/* Input fields */}
      <View style={{ marginTop: 16, gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
            Email
          </Text>
          <TextInput
            testID="auth-email-input"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="nome@esempio.it"
            placeholderTextColor="#59605B"
            style={{
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#EAE4DC',
              backgroundColor: '#FAF8F5',
              paddingHorizontal: 14,
              paddingVertical: 11,
              color: '#1F2421',
              fontSize: 14,
            }}
          />
        </View>

        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
            Password (min. 8 caratteri)
          </Text>
          <TextInput
            testID="auth-password-input"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor="#59605B"
            style={{
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#EAE4DC',
              backgroundColor: '#FAF8F5',
              paddingHorizontal: 14,
              paddingVertical: 11,
              color: '#1F2421',
              fontSize: 14,
            }}
          />
        </View>
      </View>

      {/* Error / Info banners */}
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
            testID="auth-error-text"
            style={{ color: '#611203', fontSize: 12, fontWeight: '600' }}
          >
            {errorMessage}
          </Text>
        </View>
      ) : null}

      {infoMessage ? (
        <View
          style={{
            marginTop: 14,
            backgroundColor: '#ECF2EC',
            borderWidth: 1,
            borderColor: '#5E7A6A',
            borderRadius: 16,
            padding: 12,
          }}
        >
          <Text
            testID="auth-info-text"
            style={{ color: '#1B3629', fontSize: 12, fontWeight: '600' }}
          >
            {infoMessage}
          </Text>
        </View>
      ) : null}

      {/* Primary Sage-Green Pill Button */}
      <Pressable
        testID="auth-submit-button"
        disabled={busy}
        onPress={handleSubmit}
        accessibilityRole="button"
        style={{
          marginTop: 20,
          alignItems: 'center',
          borderRadius: 9999,
          backgroundColor: '#5E7A6A',
          paddingVertical: 14,
          opacity: busy ? 0.6 : 1,
        }}
      >
        <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 14 }}>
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