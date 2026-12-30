import { toNumber } from '../../lib/number';
import { supabase } from '@/lib/supabase';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { t, useLanguage } from '../../lib/i18n';
import { Icon } from '../../components/icon';
import * as Haptics from 'expo-haptics';
import { Colors, useColors, useStyles } from '../../lib/theme';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

type Set = {
  id: string;
  weight: string;
  reps: string;
  done: boolean;
  lastWeight?: string;
  lastReps?: string;
  slideAnim: Animated.Value;
  fadeAnim: Animated.Value;
};

type Exercise = {
  id: string;
  name: string;
  sets: Set[];
  opacity: Animated.Value;
};

type LibraryExercise = {
  id: string;
  name: string;
  muscle_group: string;
  category: string;
};

const MUSCLE_GROUPS = [
  'All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Biceps', 'Triceps', 'Core', 'Cardio', 'Custom'
];

const createAnimatedSet = (
  id: string,
  lastWeight = '',
  lastReps = '',
  animateIn = true
): Set => {
  const slideAnim = new Animated.Value(animateIn ? 60 : 0);
  const fadeAnim = new Animated.Value(animateIn ? 0 : 1);

  if (animateIn) {
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, bounciness: 6 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();
  }

  return {
    id,
    weight: '',
    reps: '',
    done: false,
    lastWeight,
    lastReps,
    slideAnim,
    fadeAnim,
  };
};

export default function ActiveWorkoutScreen() {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  useLanguage();
  const router = useRouter();
  const { routineId } = useLocalSearchParams();
  const [workoutName, setWorkoutName] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [customTime, setCustomTime] = useState('');
  const [startTime] = useState(Date.now());
  const [libraryExercises, setLibraryExercises] = useState<LibraryExercise[]>([]);
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('All');
  const intervalRef = useRef<any>(null);
  const slideAnim = useRef(new Animated.Value(300)).current;
  const pickerAnim = useRef(new Animated.Value(800)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchLibraryExercises();
    if (routineId) {
      loadRoutine(routineId as string);
    } else {
      fadeAnim.setValue(1);
    }
  }, []);

  const fetchLastSets = async (exerciseName: string): Promise<{ weight: string; reps: string }[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    // De meest recente workout waarin deze oefening voorkomt
    const { data: recent } = await supabase
      .from('workouts')
      .select('date, workout_exercises!inner(weight, reps)')
      .eq('user_id', user.id)
      .eq('workout_exercises.name', exerciseName)
      .order('date', { ascending: false })
      .limit(1);

    const lastWorkout = recent?.[0]?.workout_exercises;
    if (!lastWorkout || lastWorkout.length === 0) return [];

    return lastWorkout.map(s => ({
      weight: s.weight > 0 ? String(s.weight) : '',
      reps: s.reps > 0 ? String(s.reps) : '',
    }));
  };

  const fetchLibraryExercises = async () => {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .order('name', { ascending: true });
    if (!error && data) setLibraryExercises(data);
  };

  const loadRoutine = async (id: string) => {
    const { data: routine } = await supabase
      .from('routines').select('name').eq('id', id).single();
    if (routine) setWorkoutName(routine.name);

    const { data: routineExercises } = await supabase
      .from('routine_exercises').select('*').eq('routine_id', id);
    if (routineExercises) {
      const loaded: Exercise[] = routineExercises.map((ex) => ({
        id: Date.now().toString() + ex.id,
        name: ex.name,
        opacity: new Animated.Value(1),
        sets: Array.from({ length: ex.sets }, (_, i) =>
          createAnimatedSet(`${ex.id}-${i}`, '', String(ex.reps), false)
        ),
      }));
      setExercises(loaded);
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    }
  };

  useEffect(() => {
    if (showTimer) {
      Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
    }
  }, [showTimer]);

  useEffect(() => {
    if (timerActive) {
      intervalRef.current = setInterval(() => {
        setTimer(t => {
          if (t <= 1) { setTimerActive(false); clearInterval(intervalRef.current); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [timerActive]);

  const openPicker = () => {
    setShowPicker(true);
    Animated.spring(pickerAnim, { toValue: 0, useNativeDriver: true, bounciness: 4 }).start();
  };

  const closePicker = () => {
    Animated.timing(pickerAnim, { toValue: 800, duration: 300, useNativeDriver: true })
      .start(() => {
        setShowPicker(false);
        setSearch('');
        setSelectedGroup('All');
      });
  };

  const handleSelectExercise = async (exercise: LibraryExercise) => {
    closePicker();
    const lastSets = await fetchLastSets(exercise.name);
    const newOpacity = new Animated.Value(0);
    setTimeout(() => {
      setExercises(prev => [...prev, {
        id: Date.now().toString(),
        name: exercise.name,
        opacity: newOpacity,
        sets: lastSets.length > 0
          ? lastSets.map((s, i) =>
              createAnimatedSet(Date.now().toString() + i, s.weight, s.reps, false)
            )
          : [createAnimatedSet(Date.now().toString(), '', '', false)],
      }]);
      Animated.timing(newOpacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    }, 300);
  };

  const startTimer = (seconds: number) => {
    clearInterval(intervalRef.current);
    setTimer(seconds);
    setTimerActive(true);
    setShowTimer(true);
  };

  const closeTimer = () => {
    Animated.timing(slideAnim, { toValue: 300, duration: 300, useNativeDriver: true })
      .start(() => { setShowTimer(false); slideAnim.setValue(300); });
  };

  const skipTimer = () => {
    clearInterval(intervalRef.current);
    setTimerActive(false);
    setTimer(0);
    closeTimer();
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const addSet = (exerciseId: string) => {
    setExercises(prev => prev.map(ex => {
      if (ex.id !== exerciseId) return ex;
      const lastData = ex.sets[ex.sets.length - 1];
      const newSet = createAnimatedSet(
        Date.now().toString(),
        lastData?.lastWeight || '',
        lastData?.lastReps || '',
        true
      );
      return { ...ex, sets: [...ex.sets, newSet] };
    }));
  };

  const removeSet = (exerciseId: string, setId: string) => {
    setExercises(prev => prev.map(ex => {
      if (ex.id !== exerciseId) return ex;
      const setToRemove = ex.sets.find(s => s.id === setId);
      if (!setToRemove) return ex;

      Animated.parallel([
        Animated.timing(setToRemove.slideAnim, { toValue: -60, duration: 200, useNativeDriver: true }),
        Animated.timing(setToRemove.fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start(() => {
        setExercises(prev2 => prev2.map(ex2 =>
          ex2.id === exerciseId
            ? { ...ex2, sets: ex2.sets.filter(s => s.id !== setId) }
            : ex2
        ));
      });

      return ex;
    }));
  };

  const updateSet = (exerciseId: string, setId: string, field: 'weight' | 'reps', value: string) => {
    setExercises(exercises.map(ex =>
      ex.id === exerciseId
        ? { ...ex, sets: ex.sets.map(s => s.id === setId ? { ...s, [field]: value } : s) }
        : ex
    ));
  };

  const toggleSet = (exerciseId: string, setId: string) => {
    setExercises(exercises.map(ex =>
      ex.id === exerciseId
        ? { ...ex, sets: ex.sets.map(s => s.id === setId ? { ...s, done: !s.done } : s) }
        : ex
    ));
    startTimer(90);
  };

  const removeExercise = (exerciseId: string) => {
    setExercises(exercises.filter(ex => ex.id !== exerciseId));
  };

  const updateExerciseName = (exerciseId: string, name: string) => {
    setExercises(exercises.map(ex => ex.id === exerciseId ? { ...ex, name } : ex));
  };

  const handleCancel = () => {
    Alert.alert(t('Cancel workout'), t('Are you sure? Your workout will not be saved.'), [
      { text: t('Keep going'), style: 'cancel' },
      { text: t('Discard'), style: 'destructive', onPress: () => router.back() },
    ]);
  };

  const finishWorkout = async () => {
    const durationSeconds = Math.floor((Date.now() - startTime) / 1000);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: workout, error } = await supabase
      .from('workouts')
      .insert({ user_id: user.id, name: workoutName || 'Workout', duration_seconds: durationSeconds })
      .select().single();

    if (error || !workout) {
      Alert.alert(t('Could not save your workout'), t('Check your connection and try again.'));
      return;
    }

    const toInsert = exercises.flatMap(ex =>
      ex.sets.filter(s => s.done).map(s => ({
        workout_id: workout.id,
        name: ex.name,
        sets: ex.sets.filter(s => s.done).length,
        reps: parseInt(s.reps) || 0,
        weight: toNumber(s.weight),
      }))
    );

    if (toInsert.length > 0) {
      const { error: setsError } = await supabase.from('workout_exercises').insert(toInsert);
      if (setsError) {
        await supabase.from('workouts').delete().eq('id', workout.id);
        Alert.alert(t('Could not save your workout'), t('Check your connection and try again.'));
        return;
      }
    }
    router.back();
  };

  const filteredExercises = libraryExercises.filter(ex => {
    const matchesGroup = selectedGroup === 'All' || ex.muscle_group === selectedGroup;
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
    return matchesGroup && matchesSearch;
  });

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel}>
          <Text style={styles.cancelText}>{t('Cancel')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.timerPill, timerActive && styles.timerPillActive]}
          onPress={() => setShowTimer(true)}
        >
          <Text style={[styles.timerPillText, timerActive && styles.onGreen]}>{timerActive ? `⏱ ${formatTime(timer)}` : t('Timer')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.finishButton} onPress={finishWorkout}>
          <Text style={styles.finishText}>{t('Finish')}</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.workoutNameInput}
        placeholder={t('Workout name...')}
        placeholderTextColor={colors.faint}
        value={workoutName}
        onChangeText={setWorkoutName}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: routineId ? fadeAnim : 1 }}>
          {exercises.map((exercise, exerciseIndex) => (
            <Animated.View key={exercise.id} style={[styles.exerciseCard, { opacity: exercise.opacity }]}>
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseNumberBadge}>
                  <Text style={styles.exerciseNumberText}>{exerciseIndex + 1}</Text>
                </View>
                <TextInput
                  style={styles.exerciseName}
                  value={exercise.name}
                  onChangeText={(value) => updateExerciseName(exercise.id, value)}
                  placeholderTextColor={colors.faint}
                />
                <TouchableOpacity onPress={() => removeExercise(exercise.id)}>
                  <Icon name="close" color={colors.subtle} />
                </TouchableOpacity>
              </View>

              <View style={styles.setHeader}>
                <Text style={[styles.setHeaderText, { flex: 0.5 }]}>{t('SET')}</Text>
                <Text style={styles.setHeaderText}>{t('KG')}</Text>
                <Text style={styles.setHeaderText}>{t('REPS')}</Text>
                <Text style={[styles.setHeaderText, { flex: 0.8 }]}>{t('DONE')}</Text>
              </View>

              {exercise.sets.map((set, index) => (
                <Animated.View
                  key={set.id}
                  style={[
                    styles.setRow,
                    set.done && styles.setRowDone,
                    {
                      opacity: set.fadeAnim,
                      transform: [{ translateX: set.slideAnim }],
                    },
                  ]}
                >
                  <Text style={[styles.setNumber, { flex: 0.5 }]}>{index + 1}</Text>
                  <TextInput
                    style={styles.setInput}
                    placeholder={set.lastWeight || '0'}
                    placeholderTextColor={colors.faint}
                    keyboardType="numeric"
                    value={set.weight}
                    onChangeText={(v) => updateSet(exercise.id, set.id, 'weight', v)}
                  />
                  <TextInput
                    style={styles.setInput}
                    placeholder={set.lastReps || '0'}
                    placeholderTextColor={colors.faint}
                    keyboardType="numeric"
                    value={set.reps}
                    onChangeText={(v) => updateSet(exercise.id, set.id, 'reps', v)}
                  />
                  <TouchableOpacity
                    style={[styles.checkButton, set.done && styles.checkButtonDone, { flex: 0.8 }]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                      toggleSet(exercise.id, set.id);
                    }}
                  >
                    <Icon name="checkmark" color={set.done ? '#FFFFFF' : colors.subtle} />
                  </TouchableOpacity>
                </Animated.View>
              ))}

              <View style={styles.setActionRow}>
                <TouchableOpacity style={styles.addSetButton} onPress={() => addSet(exercise.id)}>
                  <Text style={styles.addSetText}>{t('+ Add set')}</Text>
                </TouchableOpacity>
                {exercise.sets.length > 1 && (
                  <TouchableOpacity
                    style={styles.removeSetButton}
                    onPress={() => removeSet(exercise.id, exercise.sets[exercise.sets.length - 1].id)}
                  >
                    <Text style={styles.removeSetText}>{t('- Remove set')}</Text>
                  </TouchableOpacity>
                )}
              </View>
            </Animated.View>
          ))}

          <TouchableOpacity style={styles.addExerciseButton} onPress={openPicker}>
            <Text style={styles.addExerciseText}>{t('+ Add exercise')}</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>

      {/* Exercise Picker Modal */}
      {showPicker && (
        <Modal transparent animationType="none" onRequestClose={closePicker}>
          <View style={styles.modalWrapper}>
            <Pressable style={styles.overlay} onPress={closePicker} />
            <Animated.View style={[styles.pickerSheet, { transform: [{ translateY: pickerAnim }] }]}>
              <TouchableOpacity onPress={closePicker} style={styles.dragHandleWrapper}>
                <View style={styles.dragHandle} />
              </TouchableOpacity>
              <Text style={styles.pickerTitle}>{t('Add Exercise')}</Text>

              <TouchableOpacity
                style={styles.createOwnButton}
                onPress={() => {
                  closePicker();
                  setTimeout(() => router.push('/workouts/create-exercise'), 350);
                }}
              >
                <Text style={styles.createOwnButtonText}>{t('+ Create your own exercise')}</Text>
              </TouchableOpacity>

              <TextInput
                style={styles.searchInput}
                placeholder={t('Search exercises...')}
                placeholderTextColor={colors.faint}
                value={search}
                onChangeText={setSearch}
              />

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.groupScroll}
                contentContainerStyle={styles.groupContent}
              >
                {MUSCLE_GROUPS.map((group) => (
                  <TouchableOpacity
                    key={group}
                    style={[styles.groupPill, selectedGroup === group && styles.groupPillActive]}
                    onPress={() => setSelectedGroup(group)}
                  >
                    <Text style={[styles.groupPillText, selectedGroup === group && styles.groupPillTextActive]}>
                      {t(group)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {filteredExercises.map((item) => (
                  <Pressable
                    key={item.id}
                    style={({ pressed }) => [styles.exerciseRow, pressed && styles.exerciseRowPressed]}
                    onPress={() => handleSelectExercise(item)}
                  >
                    <View style={styles.exerciseRowLeft}>
                      <Text style={styles.exerciseRowName}>{item.name}</Text>
                      <Text style={styles.exerciseRowMeta}>{t(item.muscle_group)} · {t(item.category)}</Text>
                    </View>
                    <View style={styles.exerciseRowPlusBadge}>
                      <Text style={styles.exerciseRowPlus}>+</Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            </Animated.View>
          </View>
        </Modal>
      )}

      {/* Timer Modal */}
      {showTimer && (
        <Modal transparent animationType="none">
          <TouchableOpacity style={styles.overlay} onPress={closeTimer} activeOpacity={1} />
          <Animated.View style={[styles.bottomSheet, { transform: [{ translateY: slideAnim }] }]}>
            <TouchableOpacity onPress={closeTimer} style={styles.dragHandleWrapper}>
              <View style={styles.dragHandle} />
            </TouchableOpacity>
            <Text style={styles.timerTitle}>{t('Rest Timer')}</Text>
            <Text style={styles.timerDisplay}>{formatTime(timer)}</Text>
            <View style={styles.presetRow}>
              {[60, 90, 120, 180].map((sec) => (
                <TouchableOpacity
                  key={sec}
                  style={[styles.presetButton, timer === sec && timerActive && styles.presetButtonActive]}
                  onPress={() => startTimer(sec)}
                >
                  <Text style={[styles.presetText, timer === sec && timerActive && styles.onGreen]}>{sec < 120 ? `${sec}s` : `${sec / 60}m`}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.customRow}>
              <TextInput
                style={styles.customInput}
                placeholder={t('Custom seconds...')}
                placeholderTextColor={colors.faint}
                keyboardType="numeric"
                value={customTime}
                onChangeText={setCustomTime}
              />
              <TouchableOpacity
                style={styles.customButton}
                onPress={() => { if (customTime) { startTimer(parseInt(customTime)); setCustomTime(''); } }}
              >
                <Text style={styles.customButtonText}>{t('Start')}</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.skipButton} onPress={skipTimer}>
              <Text style={styles.skipText}>{t('Skip rest')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </Modal>
      )}

    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  onGreen: { color: '#FFFFFF' },
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  cancelText: { color: colors.redText, fontSize: 15, fontWeight: '600' },
  timerPill: { backgroundColor: colors.card, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  timerPillActive: { backgroundColor: '#22C55E', borderColor: '#22C55E' },
  timerPillText: { color: colors.text, fontWeight: 'bold', fontSize: 14 },
  finishButton: { backgroundColor: '#22C55E', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20 },
  finishText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  workoutNameInput: { fontSize: 26, fontWeight: 'bold', color: colors.text, marginBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.card, paddingBottom: 10 },
  exerciseCard: { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  exerciseHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 10 },
  exerciseNumberBadge: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center' },
  exerciseNumberText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },
  exerciseName: { flex: 1, fontSize: 16, fontWeight: 'bold', color: colors.text },
  removeText: { color: colors.faint, fontSize: 16 },
  setHeader: { flexDirection: 'row', marginBottom: 8, paddingHorizontal: 4 },
  setHeaderText: { color: colors.faint, fontSize: 11, fontWeight: 'bold', flex: 1, textAlign: 'center', letterSpacing: 0.5 },
  setRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingVertical: 2 },
  setRowDone: { opacity: 0.4 },
  setNumber: { color: colors.subtle, fontSize: 14, flex: 1, textAlign: 'center' },
  setInput: { flex: 1, backgroundColor: colors.background, color: colors.text, padding: 8, borderRadius: 8, textAlign: 'center', fontSize: 15, marginHorizontal: 4, borderWidth: 1, borderColor: colors.border },
  checkButton: { flex: 1, backgroundColor: colors.background, padding: 8, borderRadius: 8, alignItems: 'center', marginHorizontal: 4, borderWidth: 1, borderColor: colors.border },
  checkButtonDone: { backgroundColor: '#22C55E', borderColor: '#22C55E' },
  checkText: { color: colors.text, fontSize: 15, fontWeight: 'bold' },
  setActionRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  addSetButton: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed' },
  addSetText: { color: colors.subtle, fontSize: 13 },
  removeSetButton: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#F87171', borderStyle: 'dashed' },
  removeSetText: { color: colors.redText, fontSize: 13 },
  addExerciseButton: { borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed', borderRadius: 16, padding: 18, alignItems: 'center', marginBottom: 40 },
  addExerciseText: { color: colors.subtle, fontSize: 15 },
  modalWrapper: { flex: 1, justifyContent: 'flex-end' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
  pickerSheet: { height: '85%', backgroundColor: colors.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40, borderTopWidth: 1, borderColor: colors.border },
  dragHandleWrapper: { alignItems: 'center', marginBottom: 20 },
  dragHandle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2 },
  pickerTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text, textAlign: 'center', marginBottom: 16 },
  createOwnButton: { backgroundColor: colors.background, borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: '#22C55E' },
  createOwnButtonText: { color: colors.greenText, fontSize: 14, fontWeight: '600' },
  searchInput: { backgroundColor: colors.background, borderRadius: 12, padding: 14, color: colors.text, fontSize: 15, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  groupScroll: { marginBottom: 12, flexGrow: 0, flexShrink: 0 },
  groupContent: { gap: 8, paddingRight: 20 },
  groupPill: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, alignSelf: 'flex-start', height: 38, justifyContent: 'center' },
  groupPillActive: { backgroundColor: '#22C55E', borderColor: '#22C55E' },
  groupPillText: { color: colors.subtle, fontSize: 13, fontWeight: '600' },
  groupPillTextActive: { color: '#FFFFFF' },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: colors.background },
  exerciseRowPressed: { backgroundColor: colors.border, borderRadius: 10 },
  exerciseRowLeft: { flex: 1 },
  exerciseRowName: { fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 2 },
  exerciseRowMeta: { fontSize: 12, color: colors.subtle },
  exerciseRowPlusBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  exerciseRowPlus: { color: colors.greenText, fontSize: 18, fontWeight: 'bold' },
  bottomSheet: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 48, borderTopWidth: 1, borderColor: colors.border },
  timerTitle: { fontSize: 14, color: colors.subtle, textAlign: 'center', marginBottom: 8, letterSpacing: 1, textTransform: 'uppercase' },
  timerDisplay: { fontSize: 72, fontWeight: 'bold', color: colors.greenText, textAlign: 'center', marginBottom: 24, letterSpacing: 2 },
  presetRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  presetButton: { flex: 1, backgroundColor: colors.background, paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  presetButtonActive: { backgroundColor: '#22C55E', borderColor: '#22C55E' },
  presetText: { color: colors.text, fontSize: 14, fontWeight: 'bold' },
  customRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  customInput: { flex: 1, backgroundColor: colors.background, color: colors.text, padding: 14, borderRadius: 12, fontSize: 15, borderWidth: 1, borderColor: colors.border },
  customButton: { backgroundColor: '#22C55E', paddingHorizontal: 20, borderRadius: 12, justifyContent: 'center' },
  customButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  skipButton: { paddingVertical: 14, alignItems: 'center' },
  skipText: { color: colors.redText, fontSize: 15 },
});