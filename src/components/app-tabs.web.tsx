import {
  TabList,
  TabListProps,
  Tabs,
  TabSlot,
  TabTrigger,
  TabTriggerSlotProps,
} from 'expo-router/ui';
import { Pressable, Text, View } from 'react-native';

export default function AppTabs() {
  return (
    <Tabs style={{ flex: 1, backgroundColor: '#FAF8F5' }}>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <StitchBottomNav>
          <TabTrigger name="home" href="/" asChild>
            <StitchTabButton symbol="☀" accent="terracotta">
              Oggi
            </StitchTabButton>
          </TabTrigger>

<TabTrigger name="diary" href="/diary" asChild>
              <StitchTabButton symbol="✎" accent="sage">
                Diario
              </StitchTabButton>
            </TabTrigger>

            <TabTrigger name="goals" href="/goals" asChild>
              <StitchTabButton symbol="🎯" accent="terracotta">
                Goal
              </StitchTabButton>
            </TabTrigger>

          <TabTrigger name="circles" href="/circles" asChild>
            <StitchTabButton symbol="◎" accent="sage">
              Cerchie
            </StitchTabButton>
          </TabTrigger>

          <TabTrigger name="profile" href="/profile" asChild>
            <StitchTabButton symbol="⚙" accent="sage">
              Profilo
            </StitchTabButton>
          </TabTrigger>
        </StitchBottomNav>
      </TabList>
    </Tabs>
  );
}

interface StitchTabButtonProps extends TabTriggerSlotProps {
  symbol: string;
  accent?: 'terracotta' | 'sage';
}

export function StitchTabButton({
  children,
  isFocused,
  symbol,
  accent = 'sage',
  ref: _ref,
  ...props
}: StitchTabButtonProps) {
  const activeColor = accent === 'terracotta' ? '#9F402A' : '#5E7A6A';
  const activeBg = accent === 'terracotta' ? '#FFEDE9' : '#ECF2EC';
  const inactiveColor = '#59605B';
  const color = isFocused ? activeColor : inactiveColor;

  return (
    <Pressable
      {...props}
      style={({ pressed }) => ({
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 14,
        backgroundColor: isFocused ? activeBg : 'transparent',
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Text style={{ fontSize: 16, color, marginBottom: 2 }}>{symbol}</Text>
      <Text
        style={{
          fontSize: 11,
          fontWeight: isFocused ? '700' : '500',
          color,
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}

export function StitchBottomNav({ children, style }: TabListProps) {
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#ECE7DF',
          paddingHorizontal: 12,
          paddingTop: 8,
          paddingBottom: 12,
          gap: 6,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}