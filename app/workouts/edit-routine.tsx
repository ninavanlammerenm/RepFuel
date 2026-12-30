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
import { Colors, useColors, useStyles } from '../../lib/theme';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

type Exercise = {
  id: string;
  name: string;
  sets: string;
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

export default function EditRoutineScreen() {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams();
  // Fix: zorg dat id altijd een string is
  const routineId = Array.isArray(params.id) ? params.id[0] : params.id as string;

  const [routineName, setRoutineName] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPicker, setShowPicker] = useState(false);
  const [libraryExercises, setLibraryExercises] = useState<LibraryExercise[]>([]);
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('All');
  const pickerAnim = useRef(new Animated.Value(800)).current;

  useEffect(() => {
    fetchLibraryExercises();
    loadRoutine();
  }, []);

  const loadRoutine = async () => {
    const { data: routine } = await supabase
      .from('routines')
      .select('name')
      .eq('id', routineId)
      .single();

    if (routine) setRoutineName(routine.name);

    const { data: routineExercises } = await supabase
      .from('routine_exercises')
      .select('*')
      .eq('routine_id', routineId);

    if (routineExercises) {
      const loaded: Exercise[] = routineExercises.map((ex) => ({
        id: ex.id,
        name: ex.name,
        sets: String(ex.sets),
        opacity: new Animated.Value(1),
      }));
      setExercises(loaded);
    }

    setLoading(false);
  };

  const fetchLibraryExercises = async () => {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .order('name', { ascending: true });
    if (!error && data) setLibraryExercises(data);
  };

  const openPicker = () => {
    setShowPicker(true);
    Animated.spring(pickerAnim, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 4,
    }).start();
  };

  const closePicker = () => {
    Animated.timing(pickerAnim, {
      toValue: 800,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowPicker(false);
      setSearch('');
      setSelectedGroup('All');
    });
  };

  const handleSelectExercise = (exercise: LibraryExercise) => {
    closePicker();
    const newOpacity = new Animated.Value(0);
    setTimeout(() => {
      setExercises(prev => [...prev, {
        id: Date.now().toString(),
        name: exercise.name,
        sets: '3',
        opacity: newOpacity,
      }]);
      Animated.timing(newOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }, 300);
  };

  const updateExercise = (id: string, field: 'sets' | 'name', value: string) => {
    setExercises(exercises.map(ex =>
      ex.id === id ? { ...ex, [field]: value } : ex
    ));
  };

  const removeExercise = (id: string) => {
    setExercises(exercises.filter(ex => ex.id !== id));
  };

  const saveRoutine = async () => {
    if (!routineName.trim()) {
      Alert.alert(t('Give your routine a name first!'));
      return;
    }
    if (exercises.length === 0) {
      Alert.alert(t('Add at least one exercise!'));
      return;
    }

    setSaving(true);

    await supabase
      .from('routines')
      .update({ name: routineName })
      .eq('id', routineId);

    await supabase
      .from('routine_exercises')
      .delete()
      .eq('routine_id', routineId);

    const exercisesToInsert = exercises.map(ex => ({
      routine_id: routineId,
      name: ex.name,
      sets: parseInt(ex.sets) || 3,
      reps: 0,
    }));

    await supabase.from('routine_exercises').insert(exercisesToInsert);

    setSaving(false);
    router.back();
  };

  const deleteRoutine = () => {
    Alert.alert(
      t('Delete routine'),
      t('Are you sure you want to delete \"{name}\"?', { name: routineName }),
      [
        { text: t('Cancel'), style: 'cancel' },
        {
          text: t('Delete'),
          style: 'destructive',
          onPress: async () => {
            await supabase
              .from('routines')
              .delete()
              .eq('id', routineId);
            router.back();
          },
        },
      ]
    );
  };

  const filteredExercises = libraryExercises.filter(ex => {
    const matchesGroup = selectedGroup === 'All' || ex.muscle_group === selectedGroup;
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
    return matchesGroup && matchesSearch;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>{t('Loading...')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelText}>{t('Cancel')}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('Edit Routine')}</Text>
        <TouchableOpacity style={styles.saveButton} onPress={saveRoutine}>
          <Text style={styles.saveText}>{saving ? t('Saving...') : t('Save')}</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.routineNameInput}
        placeholder={t('Routine name...')}
        placeholderTextColor={colors.faint}
        value={routineName}
        onChangeText={setRoutineName}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {exercises.map((exercise, index) => (
          <Animated.View key={exercise.id} style={[styles.exerciseCard, { opacity: exercise.opacity }]}>
            <View style={styles.exerciseHeader}>
              <View style={styles.exerciseNumberBadge}>
                <Text style={styles.exerciseNumberText}>{index + 1}</Text>
              </View>
              <TextInput
                style={styles.exerciseName}
                value={exercise.name}
                onChangeText={(v) => updateExercise(exercise.id, 'name', v)}
                placeholderTextColor={colors.faint}
              />
              <TouchableOpacity onPress={() => removeExercise(exercise.id)}>
                <Icon name="close" color={colors.subtle} />
              </TouchableOpacity>
            </View>

            <View style={styles.setsRow}>
              <Text style={styles.setsLabel}>{t('SETS')}</Text>
              <TextInput
                style={styles.setsInput}
                value={exercise.sets}
                onChangeText={(v) => updateExercise(exercise.id, 'sets', v)}
                keyboardType="numeric"
                placeholderTextColor={colors.faint}
              />
            </View>
          </Animated.View>
        ))}

        <TouchableOpacity style={styles.addExerciseButton} onPress={openPicker}>
          <Text style={styles.addExerciseText}>{t('+ Add exercise')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={deleteRoutine}>
          <Text style={styles.deleteButtonText}>{t('Delete routine')}</Text>
        </TouchableOpacity>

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
                  setTimeout(() => router.push('/workouts/create-exercise?from=routine'), 350);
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

    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  loadingContainer: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: colors.subtle, fontSize: 16 },
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  cancelText: { color: colors.redText, fontSize: 15, fontWeight: '600', width: 60 },
  title: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  saveButton: { backgroundColor: '#22C55E', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20 },
  saveText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  routineNameInput: { fontSize: 26, fontWeight: 'bold', color: colors.text, marginBottom: 24, borderBottomWidth: 1, borderBottomColor: colors.card, paddingBottom: 10 },
  exerciseCard: { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  exerciseHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 10 },
  exerciseNumberBadge: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center' },
  exerciseNumberText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },
  exerciseName: { flex: 1, fontSize: 16, fontWeight: 'bold', color: colors.text },
  removeText: { color: colors.faint, fontSize: 16 },
  setsRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingVertical: 10, paddingHorizontal: 16, gap: 12 },
  setsLabel: { color: colors.faint, fontSize: 11, fontWeight: 'bold', letterSpacing: 1 },
  setsInput: { color: colors.text, fontSize: 18, fontWeight: 'bold', minWidth: 40 },
  addExerciseButton: { borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed', borderRadius: 16, padding: 18, alignItems: 'center', marginBottom: 12 },
  addExerciseText: { color: colors.subtle, fontSize: 15 },
  deleteButton: { borderWidth: 1, borderColor: '#F87171', borderStyle: 'dashed', borderRadius: 16, padding: 18, alignItems: 'center', marginBottom: 40 },
  deleteButtonText: { color: colors.redText, fontSize: 15 },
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
});