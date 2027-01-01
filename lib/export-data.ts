import { supabase } from './supabase';

// Alles wat bij deze gebruiker hoort, als leesbare tekst (recht op inzage en meenemen).
export async function exportMyData(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Niet ingelogd');

  const own = (table: string, columns = '*', key = 'user_id') => ({ table, columns, key });
  const parts = {
    profile: own('profiles'),
    weight: own('weight_logs'),
    nutrition: own('nutrition_logs'),
    workouts: own('workouts', '*, workout_exercises(*)'),
    routines: own('routines', '*, routine_exercises(*)'),
    exercises: own('exercises'),
    products: own('foods', '*', 'added_by'),
  };

  const result: Record<string, unknown> = { email: user.email, exported_at: new Date().toISOString() };
  for (const [name, { table, columns, key }] of Object.entries(parts)) {
    // Supabase geeft maximaal 1000 rijen per keer, dus in stukken ophalen.
    const rows: unknown[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from(table).select(columns).eq(key, user.id).order('id').range(from, from + 999);
      // Liever een foutmelding dan een half bestand.
      if (error) throw error;
      rows.push(...data);
      if (data.length < 1000) break;
    }
    result[name] = rows;
  }
  return JSON.stringify(result, null, 2);
}
