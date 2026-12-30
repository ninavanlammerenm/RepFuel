import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { localDate } from '../../lib/date';
import { weekStreak } from '../../lib/streak';
import { supabase } from '../../lib/supabase';
import { useProfile } from '../../lib/useProfile';
import { locale, t, useLanguage } from '../../lib/i18n';
import { CalorieRing } from '../../components/calorie-ring';
import { IconBadge, IconName } from '../../components/icon';

function ProgressBar({ current, target, color }: { current: number; target: number; color: string }) {
  const percentage = Math.min((current / target) * 100, 100);
  return (
    <View style={styles.progressBarBackground}>
      <View style={[styles.progressBarFill, { width: `${percentage}%`, backgroundColor: color }]} />
    </View>
  );
}

function MacroCard({ icon, label, current, target, color }: {
  icon: IconName;
  label: string;
  current: number;
  target: number;
  color: string;
}) {
  return (
    <View style={styles.macroCard}>
      <IconBadge name={icon} color={color} size={32} />
      <Text style={styles.macroLabel}>{label}</Text>
      <Text style={styles.macroValue}>{current}<Text style={styles.macroTarget}>/{target}g</Text></Text>
      <ProgressBar current={current} target={target} color={color} />
    </View>
  );
}

export default function HomeScreen() {
  useLanguage();
  const router = useRouter();
  const { profile } = useProfile();
  const [eaten, setEaten] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  const [workoutsThisWeek, setWorkoutsThisWeek] = useState(0);
  const [streak, setStreak] = useState(0);
  const [todayWorkout, setTodayWorkout] = useState<{ id: string; name: string } | null>(null);

  const TARGET_CALORIES = profile?.daily_calories || 2000;
  const TARGET_PROTEIN = profile?.daily_protein || 150;
  const TARGET_CARBS = profile?.daily_carbs || 225;
  const TARGET_FAT = profile?.daily_fat || 55;

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: logs } = await supabase
          .from('nutrition_logs')
          .select('calories, protein, carbs, fat')
          .eq('user_id', user.id)
          .eq('date', localDate());
        const sum = (key: 'calories' | 'protein' | 'carbs' | 'fat') =>
          Math.round((logs ?? []).reduce((total, log) => total + (log[key] || 0), 0));
        setEaten({ calories: sum('calories'), protein: sum('protein'), carbs: sum('carbs'), fat: sum('fat') });

        const monday = new Date();
        monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
        monday.setHours(0, 0, 0, 0);
        const { count } = await supabase
          .from('workouts')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .gte('date', monday.toISOString());
        setWorkoutsThisWeek(count ?? 0);

        const { data: allWorkouts } = await supabase
          .from('workouts')
          .select('id, name, date')
          .eq('user_id', user.id)
          .order('date', { ascending: false });
        setStreak(weekStreak((allWorkouts ?? []).map((workout) => workout.date)));
        setTodayWorkout((allWorkouts ?? []).find((workout) => localDate(new Date(workout.date)) === localDate()) ?? null);
      }
      load();
    }, []),
  );

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('Good morning');
    if (hour < 18) return t('Good afternoon');
    return t('Good evening');
  };

  const today = new Date().toLocaleDateString(locale(), {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()}</Text>
            <Text style={styles.name}>RepFuel</Text>
            <Text style={styles.date}>{today}</Text>
          </View>
        </View>

        <View style={styles.calorieCard}>
          <View style={styles.calorieRow}>
            <Text style={styles.calorieLabel}>{t('Calories')}</Text>
            <Text style={styles.calorieValue}>
              {eaten.calories}
              <Text style={styles.calorieTarget}> / {TARGET_CALORIES} kcal</Text>
            </Text>
          </View>
          <CalorieRing
            eaten={eaten.calories}
            target={TARGET_CALORIES}
            value={Math.abs(TARGET_CALORIES - eaten.calories)}
            label={eaten.calories > TARGET_CALORIES ? t('kcal over goal') : t('kcal remaining')}
          />
        </View>

        <Text style={styles.sectionTitle}>{t('Macros')}</Text>

        <View style={styles.macroRow}>
          <MacroCard icon="barbell" label={t('Protein')} current={eaten.protein} target={TARGET_PROTEIN} color="#22C55E" />
          <MacroCard icon="leaf" label={t('Carbs')} current={eaten.carbs} target={TARGET_CARBS} color="#3B82F6" />
          <MacroCard icon="water" label={t('Fat')} current={eaten.fat} target={TARGET_FAT} color="#F59E0B" />
        </View>

        <Text style={styles.sectionTitle}>{t('Today\'s workout')}</Text>

        <TouchableOpacity
          style={styles.workoutCard}
          onPress={() =>
            todayWorkout
              ? router.push({ pathname: '/workouts/workout-detail', params: { id: todayWorkout.id, name: todayWorkout.name } })
              : router.push('/(tabs)/workouts')
          }
        >
          <Text style={styles.workoutTitle}>{todayWorkout ? todayWorkout.name : t('Not trained yet today')}</Text>
          <Text style={styles.workoutSubtitle}>{todayWorkout ? t('Tap to view →') : t('Tap to start a workout →')}</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>{t('Your progress')}</Text>

        <View style={styles.progressCard}>
          <TouchableOpacity style={styles.progressRow} onPress={() => router.push('/weight' as any)}>
            <Text style={styles.progressLabel}>{t('Current weight')}</Text>
            <Text style={styles.progressValue}>{profile?.weight ? `${profile.weight} kg` : '-'}  ›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.progressRow} onPress={() => router.push('/calendar' as any)}>
            <Text style={styles.progressLabel}>{t('Workouts this week')}</Text>
            <Text style={styles.progressValue}>{workoutsThisWeek}  ›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.progressRow} onPress={() => router.push('/achievements' as any)}>
            <Text style={styles.progressLabel}>{t('Streak')}</Text>
            <Text style={styles.progressValue}>{streak} {streak === 1 ? t('week') : t('weeks')}  ›</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1117',
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  name: {
    fontSize: 32, letterSpacing: -0.5,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  date: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  calorieCard: {
    backgroundColor: '#1C2333',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24, borderWidth: 1, borderColor: '#2D3748',
  },
  calorieRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  calorieLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  calorieValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#22C55E',
  },
  calorieTarget: {
    color: '#9CA3AF',
    fontWeight: 'normal',
  },
  calorieRemaining: {
    color: '#9CA3AF',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'right',
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#374151',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 8,
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  macroCard: {
    flex: 1,
    backgroundColor: '#1C2333',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    gap: 4, borderWidth: 1, borderColor: '#2D3748',
  },
  macroEmoji: {
    fontSize: 20,
  },
  macroLabel: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  macroValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  macroTarget: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: 'normal',
  },
  workoutCard: {
    backgroundColor: '#1C2333',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#2D3748',
  },
  workoutTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  workoutSubtitle: {
    fontSize: 14,
    color: '#22C55E',
    marginTop: 4,
  },
  progressCard: {
    backgroundColor: '#1C2333',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32, borderWidth: 1, borderColor: '#2D3748',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  progressLabel: {
    fontSize: 15,
    color: '#9CA3AF',
  },
  progressValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: '#374151',
  },
});