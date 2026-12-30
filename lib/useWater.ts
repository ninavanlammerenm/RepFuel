import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

// Aantal glazen water per dag, bewaard op het toestel (per gebruiker).
export function useWater(date: string) {
  const [saved, setSaved] = useState({ date, glasses: 0 });

  async function storageKey(day: string) {
    const { data } = await supabase.auth.getSession();
    return `water:${data.session?.user.id ?? 'guest'}:${day}`;
  }

  useEffect(() => {
    let active = true;
    storageKey(date)
      .then((key) => AsyncStorage.getItem(key))
      .then((value) => {
        if (active) setSaved({ date, glasses: Number(value) || 0 });
      });
    return () => {
      active = false;
    };
  }, [date]);

  function setWater(glasses: number) {
    setSaved({ date, glasses });
    storageKey(date).then((key) => AsyncStorage.setItem(key, String(glasses)));
  }

  // Tijdens het wisselen van dag niet even de glazen van de vorige dag tonen.
  return [saved.date === date ? saved.glasses : 0, setWater] as const;
}
