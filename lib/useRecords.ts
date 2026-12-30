import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { supabase } from './supabase';

export type PersonalRecord = { name: string; weight: number; reps: number; date: string };

// Zwaarste gewicht per oefening uit alle opgeslagen workouts. Bij gelijk gewicht tellen meer reps.
export function useRecords() {
  const [records, setRecords] = useState<PersonalRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
          .from('workouts')
          .select('date, workout_exercises(name, weight, reps)')
          .eq('user_id', user.id)
          .order('date', { ascending: true });

        const best: Record<string, PersonalRecord> = {};
        for (const workout of data ?? []) {
          for (const set of workout.workout_exercises) {
            if (!set.weight) continue;
            const current = best[set.name];
            if (!current || set.weight > current.weight || (set.weight === current.weight && set.reps > current.reps)) {
              best[set.name] = { name: set.name, weight: set.weight, reps: set.reps, date: workout.date };
            }
          }
        }
        setRecords(Object.values(best).sort((a, b) => a.name.localeCompare(b.name)));
      }
      load();
    }, []),
  );

  return records;
}
