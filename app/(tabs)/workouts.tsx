import { supabase } from '@/lib/supabase';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { locale, t, useLanguage } from '../../lib/i18n';
import { Icon } from '../../components/icon';
import { Colors, useColors, useStyles } from '../../lib/theme';

type Workout = {
  id: string;
  name: string;
  date: string;
  duration_seconds: number;
};

type Routine = {
  id: string;
  name: string;
  exercise_count: number;
};

export default function WorkoutsScreen() {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  useLanguage();
  const router = useRouter();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);

  useFocusEffect(
    useCallback(() => {
      fetchWorkouts();
      fetchRoutines();
    }, [])
  );

  const fetchWorkouts = async () => {
    const { data, error } = await supabase
      .from('workouts')
      .select('*')
      .order('date', { ascending: false })
      .limit(10);

    if (error) {
      console.error('Error fetching workouts:', error);
      return;
    }

    setWorkouts(data || []);
  };

  const fetchRoutines = async () => {
    const { data, error } = await supabase
      .from('routines')
      .select('id, name, routine_exercises(count)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching routines:', error);
      return;
    }

    const formatted = (data || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      exercise_count: r.routine_exercises?.[0]?.count || 0,
    }));

    setRoutines(formatted);
  };

  const deleteRoutine = (routine: Routine) => {
    Alert.alert(
      t('Delete routine'),
      t('Are you sure you want to delete \"{name}\"?', { name: routine.name }),
      [
        { text: t('Cancel'), style: 'cancel' },
        {
          text: t('Delete'),
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase
              .from('routines')
              .delete()
              .eq('id', routine.id);

            if (error) {
              console.error('Error deleting routine:', error);
              return;
            }

            setRoutines(routines.filter(r => r.id !== routine.id));
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'short' });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor((seconds || 0) / 60);
    return `${minutes} min`;
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>{t('Workouts')}</Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => router.push('/workouts/active-workout')}
          >
            <Text style={styles.startButtonText}>{t('▶  Start workout')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.routineButton}
            onPress={() => router.push('/workouts/create-routine')}
          >
            <Text style={styles.routineButtonText}>{t('+  New routine')}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>{t('My routines')}</Text>

        {routines.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t('No routines yet')}</Text>
            <Text style={styles.emptySubText}>{t('Create your first routine!')}</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.routineScroll}>
            {routines.map((routine) => (
              <View key={routine.id} style={styles.routineCard}>
                <TouchableOpacity
                  style={styles.deleteRoutineButton}
                  onPress={() => deleteRoutine(routine)}
                >
                  <Icon name="close" color={colors.subtle} />
                </TouchableOpacity>
                <Text style={styles.routineCardName}>{routine.name}</Text>
                <Text style={styles.routineCardMeta}>{routine.exercise_count}{' '}{t('exercises')}</Text>
                <View style={styles.routineCardButtons}>
                  <TouchableOpacity
                    style={styles.editRoutineButton}
                    onPress={() => router.push(`/workouts/edit-routine?id=${routine.id}` as any)}
                  >
                    <Text style={styles.editRoutineText}>{t('Edit')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.startRoutineButton}
                    onPress={() => router.push(`/workouts/active-workout?routineId=${routine.id}`)}
                  >
                    <Text style={styles.startRoutineText}>{t('Start')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        <Text style={styles.sectionTitle}>{t('Recent workouts')}</Text>

        {workouts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t('No workouts yet')}</Text>
            <Text style={styles.emptySubText}>{t('Start your first workout!')}</Text>
          </View>
        ) : (
          workouts.map((workout) => (
            <TouchableOpacity
              key={workout.id}
              style={styles.workoutCard}
              onPress={() => router.push(`/workouts/workout-detail?id=${workout.id}&name=${workout.name}`)}
            >
              <View>
                <Text style={styles.workoutName}>{workout.name}</Text>
                <Text style={styles.workoutMeta}>{formatDate(workout.date)}</Text>
              </View>
              <View style={styles.workoutRight}>
                <Text style={styles.workoutDuration}>{formatDuration(workout.duration_seconds)}</Text>
                <Text style={styles.arrow}>→</Text>
              </View>
            </TouchableOpacity>
          ))
        )}

      </ScrollView>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  startButton: {
    flex: 1,
    backgroundColor: '#22C55E',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  routineButton: {
    flex: 1,
    backgroundColor: colors.card,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  routineButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 14,
  },
  routineScroll: {
    marginBottom: 32,
  },
  routineCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    width: 150,
    borderWidth: 1,
    borderColor: colors.border,
    borderTopColor: '#22C55E',
    borderTopWidth: 3,
  },
  deleteRoutineButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteRoutineText: {
    color: colors.faint,
    fontSize: 14,
    fontWeight: 'bold',
  },
  routineCardName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
    marginTop: 20,
  },
  routineCardMeta: {
    fontSize: 12,
    color: colors.subtle,
    marginBottom: 16,
  },
  routineCardButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  editRoutineButton: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  editRoutineText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: 'bold',
  },
  startRoutineButton: {
    flex: 1,
    backgroundColor: '#22C55E',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  startRoutineText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  workoutCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  workoutMeta: {
    fontSize: 12,
    color: colors.subtle,
  },
  workoutRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  workoutDuration: {
    fontSize: 13,
    color: colors.greenText,
    fontWeight: 'bold',
  },
  arrow: {
    color: colors.subtle,
    fontSize: 16,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 32,
    marginBottom: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  emptySubText: {
    color: colors.subtle,
    fontSize: 14,
  },
});