import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { achievements, Stats } from '../lib/achievements';
import { t, useLanguage } from '../lib/i18n';
import { longestStreak } from '../lib/streak';
import { supabase } from '../lib/supabase';
import { IconBadge } from '../components/icon';

export default function AchievementsScreen() {
  useLanguage();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const [workouts, food, weight, routines] = await Promise.all([
          supabase.from('workouts').select('date').eq('user_id', user.id),
          supabase.from('nutrition_logs').select('date').eq('user_id', user.id),
          supabase.from('weight_logs').select('date').eq('user_id', user.id),
          supabase.from('routines').select('id').eq('user_id', user.id),
        ]);
        setStats({
          workouts: workouts.data?.length ?? 0,
          longestStreak: longestStreak((workouts.data ?? []).map((row) => row.date)),
          foodDays: new Set((food.data ?? []).map((row) => row.date)).size,
          weighIns: weight.data?.length ?? 0,
          routines: routines.data?.length ?? 0,
        });
      }
      load();
    }, []),
  );

  const list = stats ? achievements(stats) : [];
  const done = list.filter((item) => item.current >= item.target).length;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>{t('← Back')}</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('Achievements')}</Text>
        {stats && <Text style={styles.subtitle}>{t('{done} of {total} earned', { done, total: list.length })}</Text>}

        {list.map((item) => {
          const earned = item.current >= item.target;
          return (
            <View key={item.id} style={[styles.card, earned && styles.cardEarned]}>
              <IconBadge name={item.icon} color={earned ? '#22C55E' : '#6B7280'} size={44} />
              <View style={styles.info}>
                <Text style={styles.name}>{t(item.title)}</Text>
                <Text style={styles.description}>{t(item.description)}</Text>
                <View style={styles.bar}>
                  <View style={[styles.fill, { width: `${(item.current / item.target) * 100}%` }]} />
                </View>
              </View>
              <Text style={styles.progress}>{earned ? '✓' : `${item.current}/${item.target}`}</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1117', paddingHorizontal: 24, paddingTop: 60 },
  back: { color: '#9CA3AF', fontSize: 16, marginBottom: 16 },
  title: { fontSize: 32, letterSpacing: -0.5, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#9CA3AF', marginBottom: 20 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1C2333',
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardEarned: { borderColor: '#22C55E' },
  info: { flex: 1 },
  name: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  description: { color: '#9CA3AF', fontSize: 13, marginBottom: 8 },
  bar: { height: 4, backgroundColor: '#374151', borderRadius: 2 },
  fill: { height: 4, backgroundColor: '#22C55E', borderRadius: 2 },
  progress: { color: '#9CA3AF', fontSize: 13, fontWeight: 'bold', minWidth: 36, textAlign: 'right' },
});
