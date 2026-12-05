import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import React from 'react';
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