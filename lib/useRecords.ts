import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { supabase } from './supabase';

export type PersonalRecord = {
  name: string;
  weight: number;
  reps: number;
  date: string;
  // Zwaarste gewicht per workout, oudste eerst
  history: { date: string; weight: number }[];
};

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
            const record = (best[set.name] ??= { name: set.name, weight: 0, reps: 0, date: workout.date, history: [] });
            if (set.weight > record.weight || (set.weight === record.weight && set.reps > record.reps)) {
              Object.assign(record, { weight: set.weight, reps: set.reps, date: workout.date });
            }
            const last = record.history[record.history.length - 1];
            if (last?.date === workout.date) last.weight = Math.max(last.weight, set.weight);
            else record.history.push({ date: workout.date, weight: set.weight });
          }
        }
        setRecords(Object.values(best).sort((a, b) => a.name.localeCompare(b.name)));
      }
      load();
    }, []),
  );

  return records;
}
