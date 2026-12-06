import '@/global.css';

import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { AuthProvider } from '@/features/auth/AuthContext';
import { CirclesProvider } from '@/features/circles/CirclesContext';
import { GoalsProvider } from '@/features/goals/GoalsContext';
import { TrackingProvider } from '@/features/tracking/TrackingContext';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
<AuthProvider>
    <TrackingProvider>
      <CirclesProvider>
          <GoalsProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AnimatedSplashOverlay />
          <AppTabs />
        </ThemeProvider>
          </GoalsProvider>
      </CirclesProvider>
      </TrackingProvider>
    </AuthProvider>
  );
}

