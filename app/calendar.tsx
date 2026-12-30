import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { monthGrid } from '../lib/calendar';
import { localDate } from '../lib/date';
import { locale, t, useLanguage } from '../lib/i18n';
import { supabase } from '../lib/supabase';
import { Colors, useStyles } from '../lib/theme';

type Workout = { id: string; name: string; date: string };

export default function CalendarScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
          .from('workouts')
          .select('id, name, date')
          .eq('user_id', user.id)
          .order('date', { ascending: false });
        setWorkouts(data ?? []);
      }
      load();
    }, []),
  );

  const year = month.getFullYear();
  const index = month.getMonth();
  const today = localDate();
  const dayKey = (day: number) => localDate(new Date(year, index, day));
  const inMonth = workouts.filter((workout) => localDate(new Date(workout.date)).startsWith(dayKey(1).slice(0, 7)));
  const trained = new Set(inMonth.map((workout) => localDate(new Date(workout.date))));
  // 5 januari 2026 is een maandag
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Date(2026, 0, 5 + i).toLocaleDateString(locale(), { weekday: 'short' }).slice(0, 2),
  );
  const isCurrentMonth = dayKey(1).slice(0, 7) === today.slice(0, 7);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>{t('← Back')}</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('Calendar')}</Text>

        <View style={styles.card}>
          <View style={styles.monthRow}>
            <TouchableOpacity onPress={() => setMonth(new Date(year, index - 1, 1))} hitSlop={12}>
              <Text style={styles.arrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.month}>{month.toLocaleDateString(locale(), { month: 'long', year: 'numeric' })}</Text>
            <TouchableOpacity onPress={() => setMonth(new Date(year, index + 1, 1))} disabled={isCurrentMonth} hitSlop={12}>
              <Text style={[styles.arrow, isCurrentMonth && styles.arrowDisabled]}>›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.week}>
            {weekdays.map((name) => (
              <Text key={name} style={styles.weekday}>{name}</Text>
            ))}
          </View>

          {monthGrid(year, index).map((week, w) => (
            <View key={w} style={styles.week}>
              {week.map((day, d) => (
                <View key={d} style={styles.cell}>
                  {day !== null && (
                    <View style={[styles.day, trained.has(dayKey(day)) && styles.dayTrained, dayKey(day) === today && styles.dayToday]}>
                      <Text style={[styles.dayText, trained.has(dayKey(day)) && styles.dayTextTrained]}>{day}</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>

        <Text style={styles.count}>{t('Workouts this month: {count}', { count: inMonth.length })}</Text>

        {inMonth.map((workout) => (
          <TouchableOpacity
            key={workout.id}
            style={styles.row}
            onPress={() => router.push({ pathname: '/workouts/workout-detail', params: { id: workout.id, name: workout.name } })}
          >
            <Text style={styles.rowName}>{workout.name}</Text>
            <Text style={styles.rowDate}>
              {new Date(workout.date).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  dayTextTrained: { color: '#FFFFFF' },
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24, paddingTop: 60 },
  back: { color: colors.muted, fontSize: 16, marginBottom: 16 },
  title: { fontSize: 32, letterSpacing: -0.5, fontWeight: 'bold', color: colors.text, marginBottom: 20 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingHorizontal: 8 },
  month: { color: colors.text, fontSize: 16, fontWeight: 'bold', textTransform: 'capitalize' },
  arrow: { color: colors.text, fontSize: 28 },
  arrowDisabled: { color: colors.secondary },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', color: colors.subtle, fontSize: 12, marginBottom: 4 },
  cell: { flex: 1, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  dayTrained: { backgroundColor: '#22C55E' },
  dayToday: { borderColor: colors.text },
  dayText: { color: colors.text, fontSize: 14 },
  count: { color: colors.muted, fontSize: 14, marginBottom: 8 },
  row: { backgroundColor: colors.card, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  rowName: { color: colors.text, fontSize: 15, fontWeight: 'bold', marginBottom: 2 },
  rowDate: { color: colors.muted, fontSize: 13 },
});
