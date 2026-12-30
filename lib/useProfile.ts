import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { supabase } from './supabase';

export type Profile = {
  name: string | null;
  birth_date: string | null;
  height: number | null;
  weight: number | null;
  goal: string | null;
  daily_calories: number | null;
  daily_protein: number | null;
  daily_carbs: number | null;
  daily_fat: number | null;
};

// Haalt het profiel van de ingelogde gebruiker op, elke keer dat het scherm in beeld komt.
export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState('');

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        setEmail(user.email ?? '');
        const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle();
        setProfile(data);
      }
      load();
    }, []),
  );

  return { profile, email };
}
