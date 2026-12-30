import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-url-polyfill/auto';
import { OnboardingProvider } from '../lib/OnboardingContext';
import { useColors, useTheme } from '../lib/theme';

export default function Layout() {
  const theme = useTheme();
  const colors = useColors();
  return (
    <OnboardingProvider>
      <StatusBar style={theme === 'light' ? 'dark' : 'light'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {/* Na in- of uitloggen rustig vervagen */}
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        {/* Schermen om iets toe te voegen of aan te passen komen van onderen */}
        <Stack.Screen name="nutrition/add-food" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="nutrition/edit-log" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="workouts/active-workout" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="edit-profile" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
    </OnboardingProvider>
  );
}