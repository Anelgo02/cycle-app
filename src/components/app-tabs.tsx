import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
<NativeTabs
    backgroundColor="#FFFFFF"
    indicatorColor="#5E7A6A"
    labelStyle={{ selected: { color: "#5E7A6A" } }}>
    <NativeTabs.Trigger name="/">
      <NativeTabs.Trigger.Label>Oggi</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon
        src={require('@/assets/images/tabIcons/home.png')}
        renderingMode="template"
      />
    </NativeTabs.Trigger>

    <NativeTabs.Trigger name="/diary">
        <NativeTabs.Trigger.Label>Diario</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/diary.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="/goals">
        <NativeTabs.Trigger.Label>Goal</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/goals.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="/profile">
      <NativeTabs.Trigger.Label>Diario</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon
        src={require('@/assets/images/tabIcons/diary.png')}
        renderingMode="template"
      />
    </NativeTabs.Trigger>


    <NativeTabs.Trigger name="/profile">
      <NativeTabs.Trigger.Label>Profilo</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon
        src={require('@/assets/images/tabIcons/explore.png')}
        renderingMode="template"
      />
    </NativeTabs.Trigger>
  </NativeTabs>
  );
}
