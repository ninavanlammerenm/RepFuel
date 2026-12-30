import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { nl } from './nl';

export type Language = 'nl' | 'en';

const KEY = 'language';
let language: Language = 'nl';
const listeners = new Set<() => void>();

function apply(next: Language) {
  language = next;
  listeners.forEach((listener) => listener());
}

AsyncStorage.getItem(KEY)
  .then((saved) => {
    if (saved === 'nl' || saved === 'en') apply(saved);
  })
  .catch(() => {});

export function setLanguage(next: Language) {
  apply(next);
  AsyncStorage.setItem(KEY, next).catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Roep dit aan in elk scherm, zodat het opnieuw tekent als de taal wisselt. */
export function useLanguage() {
  return useSyncExternalStore(subscribe, () => language, () => language);
}

/** De Engelse tekst is de sleutel. Waarden die in de database staan blijven Engels. */
export function t(text: string, values?: Record<string, string | number>) {
  let result = language === 'nl' ? (nl[text] ?? text) : text;
  for (const [name, value] of Object.entries(values ?? {})) {
    result = result.replace(`{${name}}`, String(value));
  }
  return result;
}

export function locale() {
  return language === 'nl' ? 'nl-NL' : 'en-GB';
}
