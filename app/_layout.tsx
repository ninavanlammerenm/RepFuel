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
      />
    </OnboardingProvider>
  );
}