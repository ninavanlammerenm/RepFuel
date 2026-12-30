import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

export type Theme = 'dark' | 'light';

const dark = {
  background: '#0D1117',
  card: '#1C2333',
  border: '#2D3748',
  secondary: '#374151',
  faint: '#4B5563',
  subtle: '#6B7280',
  muted: '#9CA3AF',
  text: '#FFFFFF',
  greenText: '#22C55E',
  redText: '#F87171',
  mint: '#34D399',
  violet: '#A78BFA',
  amber: '#FBBF24',
  waterEmpty: '#242D3F',
  waterFull: '#1E3A8A',
};

export type Colors = typeof dark;

// Tekstkleuren zijn hier donkerder, anders zijn ze op wit niet te lezen
const light: Colors = {
  background: '#F4F6F9',
  card: '#FFFFFF',
  border: '#E2E8F0',
  secondary: '#E2E8F0',
  faint: '#94A3B8',
  subtle: '#64748B',
  muted: '#475569',
  text: '#0F172A',
  greenText: '#15803D',
  redText: '#DC2626',
  mint: '#047857',
  violet: '#6D28D9',
  amber: '#B45309',
  waterEmpty: '#EEF2F7',
  waterFull: '#BFDBFE',
};

const KEY = 'theme';
let theme: Theme = 'dark';
const listeners = new Set<() => void>();

function apply(next: Theme) {
  theme = next;
  // Ook meldingen en toetsenbord van de telefoon kleuren mee (bestaat niet op web)
  Appearance.setColorScheme?.(next);
  listeners.forEach((listener) => listener());
}

AsyncStorage.getItem(KEY)
  .then((saved) => apply(saved === 'light' ? 'light' : 'dark'))
  .catch(() => {});

export function setTheme(next: Theme) {
  apply(next);
  AsyncStorage.setItem(KEY, next).catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTheme() {
  return useSyncExternalStore(subscribe, () => theme, () => theme);
}

export function useColors(): Colors {
  return useTheme() === 'light' ? light : dark;
}

const cache = new Map<unknown, Map<Colors, unknown>>();

/** Maakt de stijlen één keer per thema. */
export function useStyles<T>(make: (colors: Colors) => T): T {
  const colors = useColors();
  let perTheme = cache.get(make);
  if (!perTheme) cache.set(make, (perTheme = new Map()));
  if (!perTheme.has(colors)) perTheme.set(colors, make(colors));
  return perTheme.get(colors) as T;
}
