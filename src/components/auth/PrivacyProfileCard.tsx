import { Pressable, Switch, Text, View } from 'react-native';

import type {
  AuthSessionUser,
  ProfileUpdateInput,
  UserProfile,
} from '@/domain/profile/types';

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
  const anySharingActive = circlesEnabled || profile.communityOptIn;
  const displayName = profile.displayName?.trim() || 'Spazio Privato';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <View testID="privacy-profile-card" style={{ width: '100%', gap: 20 }}>
      {/* 1. User Summary Card */}
      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderColor: '#EAE4DC',
          borderWidth: 1,
          borderRadius: 24,
          padding: 20,
          gap: 16,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: '#ECF2EC',
              borderWidth: 1,
              borderColor: '#EAE4DC',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: '700', color: '#1B3629' }}>
              {initial}
            </Text>
          </View>

          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 20, lineHeight: 26, fontWeight: '600', color: '#1F2421' }}>
              {displayName}
            </Text>
            <Text style={{ fontSize: 13, lineHeight: 19, color: '#59605B' }}>
              {user.email ?? 'Account locale'}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: '#EAE4DC',
          }}
        >
          <View
            style={{
              backgroundColor: '#FAF8F5',
              borderColor: '#EAE4DC',
              borderWidth: 1,
              borderRadius: 9999,
              paddingHorizontal: 12,
              paddingVertical: 4,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '500', color: '#1F2421' }}>
              Ciclo medio: {profile.defaultCycleLength} giorni
            </Text>
          </View>

          <View
            style={{
              backgroundColor: '#FAF8F5',
              borderColor: '#EAE4DC',
              borderWidth: 1,
              borderRadius: 9999,
              paddingHorizontal: 12,
              paddingVertical: 4,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '500', color: '#59605B' }}>
              Flusso: {profile.defaultPeriodLength} gg
            </Text>
          </View>
        </View>
      </View>

      {/* 2. Controllo Privacy Card */}
      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderColor: '#EAE4DC',
          borderWidth: 1,
          borderRadius: 24,
          padding: 20,
          gap: 16,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: '600', color: '#1F2421' }}>
            Controllo Privacy
          </Text>
          <View
            style={{
              backgroundColor: anySharingActive ? '#FFEDE9' : '#ECF2EC',
              borderRadius: 9999,
              paddingHorizontal: 12,
              paddingVertical: 4,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                color: anySharingActive ? '#611203' : '#1B3629',
              }}
            >
              {anySharingActive ? 'Opt-in attivo' : 'Tutto Privato'}
            </Text>
          </View>
        </View>

        <View>
          {/* Toggle 1: Cerchie */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              paddingBottom: 14,
              borderBottomWidth: 1,
              borderBottomColor: '#EAE4DC',
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#1F2421' }}>
                Condivisione con le Cerchie
              </Text>
              <Text style={{ fontSize: 13, lineHeight: 19, color: '#59605B' }}>
                Consenti proiezioni autorizzate alle tue cerchie di fiducia (mai note o diario).
              </Text>
            </View>
            <Switch
              testID="privacy-circles-switch"
              disabled={busy}
              value={circlesEnabled}
              trackColor={{ false: '#EAE4DC', true: '#5E7A6A' }}
              onValueChange={(enabled) =>
                void onUpdateProfile({
                  defaultVisibility: enabled ? 'circles_only' : 'private',
                })
              }
            />
          </View>

          {/* Toggle 2: Community */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              paddingTop: 14,
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#1F2421' }}>
                Spazio Community
              </Text>
              <Text style={{ fontSize: 13, lineHeight: 19, color: '#59605B' }}>
                Partecipa in forma anonima alle discussioni per fase senza esporre il tuo profilo.
              </Text>
            </View>
            <Switch
              testID="privacy-community-switch"
              disabled={busy}
              value={profile.communityOptIn}
              trackColor={{ false: '#EAE4DC', true: '#5E7A6A' }}
              onValueChange={(enabled) =>
                void onUpdateProfile({ communityOptIn: enabled })
              }
            />
          </View>
        </View>

        <View
          style={{
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: '#EAE4DC',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Text style={{ fontSize: 12, color: '#5E7A6A' }}>✓</Text>
          <Text style={{ fontSize: 12, fontWeight: '500', color: '#324C3E' }}>
            Consenso esplicito ai dati personali attivo
          </Text>
        </View>
      </View>

      {/* Feedback messages */}
      {errorMessage ? (
        <View
          style={{
            backgroundColor: '#FFEDE9',
            borderColor: '#D96B52',
            borderWidth: 1,
            borderRadius: 16,
            padding: 12,
          }}
        >
          <Text
            testID="profile-error-text"
            style={{ fontSize: 12, fontWeight: '600', color: '#611203' }}
          >
            {errorMessage}
          </Text>
        </View>
      ) : null}

      {infoMessage ? (
        <View
          style={{
            backgroundColor: '#ECF2EC',
            borderColor: '#5E7A6A',
            borderWidth: 1,
            borderRadius: 16,
            padding: 12,
          }}
        >
          <Text
            testID="profile-info-text"
            style={{ fontSize: 12, fontWeight: '600', color: '#1B3629' }}
          >
            {infoMessage}
          </Text>
        </View>
      ) : null}

      {/* 3. Reset Istantaneo Privacy Card */}
      <View
        style={{
          backgroundColor: '#FFEDE9',
          borderColor: 'rgba(217, 107, 82, 0.35)',
          borderWidth: 1,
          borderRadius: 24,
          padding: 20,
          gap: 12,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: '600', color: '#9F402A' }}>
          Reset istantaneo privacy
        </Text>
        <Text style={{ fontSize: 13, lineHeight: 19, color: '#611203' }}>
          Disattiva subito ogni condivisione verso cerchie e community con un solo tocco.
        </Text>
        <Pressable
          testID="reset-all-private-button"
          disabled={busy}
          onPress={() => void onResetAllToPrivate()}
          accessibilityRole="button"
          style={{
            backgroundColor: '#D96B52',
            borderRadius: 9999,
            paddingVertical: 13,
            alignItems: 'center',
            opacity: busy ? 0.6 : 1,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '600', color: '#3D0600' }}>
            Riporta tutto a Privato
          </Text>
        </Pressable>
      </View>

      {/* 4. Azioni Account Card */}
      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderColor: '#EAE4DC',
          borderWidth: 1,
          borderRadius: 24,
          paddingHorizontal: 20,
          paddingVertical: 4,
        }}
      >
        <Pressable
          testID="profile-signout-button"
          disabled={busy}
          onPress={() => void onSignOut()}
          accessibilityRole="button"
          style={{
            paddingVertical: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text style={{ fontSize: 15, fontWeight: '600', color: '#BA1A1A' }}>
            Esci dall’account
          </Text>
          <Text style={{ fontSize: 16, color: '#BA1A1A' }}>›</Text>
        </Pressable>
      </View>
    </View>
  );
}