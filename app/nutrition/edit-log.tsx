import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Icon } from '../../components/icon';
import { t, useLanguage } from '../../lib/i18n';
import { toNumber } from '../../lib/number';
import { supabase } from '../../lib/supabase';
import { Colors, useStyles } from '../../lib/theme';

const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const PORTIONS = [
  { label: '½×', factor: 0.5 },
  { label: '1×', factor: 1 },
  { label: '1½×', factor: 1.5 },
  { label: '2×', factor: 2 },
];

type Values = { calories: number; protein: number; carbs: number; fat: number };

const scaled = (values: Values, factor: number) => ({
  calories: String(Math.round(values.calories * factor)),
  protein: String(Math.round(values.protein * factor * 10) / 10),
  carbs: String(Math.round(values.carbs * factor * 10) / 10),
  fat: String(Math.round(values.fat * factor * 10) / 10),
});

export default function EditLogScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [original, setOriginal] = useState<Values | null>(null);
  const [name, setName] = useState('');
  const [meal, setMeal] = useState('Breakfast');
  const [fields, setFields] = useState(scaled({ calories: 0, protein: 0, carbs: 0, fat: 0 }, 1));
  const [portion, setPortion] = useState<number | null>(1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.from('nutrition_logs').select('*').eq('id', id).single();
      if (error || !data) {
        Alert.alert(t('Something went wrong, try again.'));
        router.back();
        return;
      }
      const values = {
        calories: data.calories || 0,
        protein: data.protein || 0,
        carbs: data.carbs || 0,
        fat: data.fat || 0,
      };
      setOriginal(values);
      setName(data.food_name || '');
      setMeal(data.meal_type || 'Breakfast');
      setFields(scaled(values, 1));
    };
    load();
  }, [id, router]);

  const choosePortion = (factor: number) => {
    if (!original) return;
    setPortion(factor);
    setFields(scaled(original, factor));
  };

  const setField = (key: keyof Values, value: string) => {
    setPortion(null);
    setFields((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    if (!name.trim()) {
      Alert.alert(t('Fill in a food name first!'));
      return;
    }
    setSaving(true);
    const { data, error } = await supabase
      .from('nutrition_logs')
      .update({
        food_name: name.trim(),
        meal_type: meal,
        calories: Math.max(0, Math.round(toNumber(fields.calories))),
        protein: Math.max(0, toNumber(fields.protein)),
        carbs: Math.max(0, toNumber(fields.carbs)),
        fat: Math.max(0, toNumber(fields.fat)),
      })
      .eq('id', id)
      .select();

    // Een update die door RLS geweigerd wordt geeft geen fout, alleen nul regels.
    if (error || !data?.length) {
      Alert.alert(t('Something went wrong, try again.'));
      setSaving(false);
      return;
    }
    router.back();
  };

  const input = (label: string, key: keyof Values) => (
    <View style={[styles.card, { flex: 1 }]}>
      <Text style={styles.label}>{t(label)}</Text>
      <TextInput
        style={styles.input}
        value={fields[key]}
        onChangeText={(value) => setField(key, value)}
        keyboardType="decimal-pad"
        accessibilityLabel={t(label)}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
          <Icon name="close" color={styles.title.color} />
        </Pressable>
        <Text style={styles.title}>{t('Edit meal')}</Text>
      </View>

      {original && (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.label}>{t('Food name')}</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} accessibilityLabel={t('Food name')} />
          </View>

          <Text style={styles.section}>{t('Portion')}</Text>
          <View style={styles.row}>
            {PORTIONS.map((option) => (
              <Pressable
                key={option.label}
                style={[styles.chip, portion === option.factor && styles.chipActive]}
                onPress={() => choosePortion(option.factor)}
              >
                <Text style={[styles.chipText, portion === option.factor && styles.chipTextActive]}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.row}>
            {input('Calories', 'calories')}
            {input('Protein (g)', 'protein')}
          </View>
          <View style={styles.row}>
            {input('Carbs (g)', 'carbs')}
            {input('Fat (g)', 'fat')}
          </View>

          <Text style={styles.section}>{t('Meal')}</Text>
          <View style={[styles.row, { flexWrap: 'wrap' }]}>
            {MEALS.map((option) => (
              <Pressable
                key={option}
                style={[styles.mealChip, meal === option && styles.chipActive]}
                onPress={() => setMeal(option)}
              >
                <Text style={[styles.chipText, meal === option && styles.chipTextActive]}>{t(option)}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable style={styles.saveButton} onPress={save} disabled={saving}>
            <Text style={styles.saveText}>{saving ? t('Saving...') : t('Save changes')}</Text>
          </Pressable>
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 60, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  title: { color: colors.text, fontSize: 22, fontWeight: 'bold' },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border },
  label: { color: colors.subtle, fontSize: 11, fontWeight: 'bold', letterSpacing: 0.5, marginBottom: 6, textTransform: 'uppercase' },
  input: { color: colors.text, fontSize: 17, fontWeight: 'bold' },
  section: { color: colors.text, fontSize: 15, fontWeight: 'bold', marginTop: 8, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 2 },
  chip: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginBottom: 10 },
  mealChip: { flexGrow: 1, flexBasis: '45%', alignItems: 'center', paddingVertical: 12, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginBottom: 2 },
  chipActive: { borderColor: '#22C55E', backgroundColor: '#22C55E22' },
  chipText: { color: colors.text, fontSize: 14 },
  chipTextActive: { color: colors.greenText, fontWeight: 'bold' },
  saveButton: { backgroundColor: '#22C55E', borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 16, marginBottom: 40 },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});
