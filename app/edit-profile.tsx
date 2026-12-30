import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { localDate } from '../lib/date';
import { t, useLanguage } from '../lib/i18n';
import { toNumber } from '../lib/number';
import { supabase } from '../lib/supabase';
import { ACTIVITY_LABELS, calculateTargets, GOAL_LABELS } from '../lib/targets';
import { Colors, useColors, useStyles } from '../lib/theme';

type Form = {
  name: string;
  height: string;
  weight: string;
  bodyFat: string;
  goal: string;
  activityLevel: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
};

function Field({ label, value, onChange, numeric = true }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  numeric?: boolean;
}) {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        maxLength={numeric ? 5 : 40}
        placeholder="-"
        placeholderTextColor={colors.subtle}
      />
    </View>
  );
}

function Choices({ options, selected, onSelect }: {
  options: Record<string, string>;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.choices}>
      {Object.entries(options).map(([id, label]) => (
        <TouchableOpacity key={id} style={[styles.choice, selected === id && styles.choiceSelected]} onPress={() => onSelect(id)}>
          <Text style={[styles.choiceText, selected === id && styles.choiceTextSelected]}>{t(label)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function EditProfileScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const [form, setForm] = useState<Form | null>(null);
  // Wat niet op dit scherm staat, maar wel nodig is voor de berekening
  const [base, setBase] = useState({ userId: '', gender: '', birthDate: '', weight: 0 });
  const [saving, setSaving] = useState(false);

  // Eén keer laden: opnieuw laden zou je invoer overschrijven
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle();
      const text = (value: unknown) => (value === null || value === undefined ? '' : String(value));
      setBase({ userId: user.id, gender: text(data?.gender), birthDate: text(data?.birth_date), weight: Number(data?.weight ?? 0) });
      setForm({
        name: text(data?.name),
        height: text(data?.height),
        weight: text(data?.weight),
        bodyFat: data?.body_fat ? String(data.body_fat) : '',
        goal: text(data?.goal),
        activityLevel: text(data?.activity_level),
        calories: text(data?.daily_calories),
        protein: text(data?.daily_protein),
        carbs: text(data?.daily_carbs),
        fat: text(data?.daily_fat),
      });
    }
    load();
  }, []);

  if (!form) {
    return <View style={styles.container} />;
  }

  const set = (field: keyof Form) => (value: string) => setForm((prev) => prev && { ...prev, [field]: value });

  const validBody = () => {
    const height = toNumber(form.height);
    const weight = toNumber(form.weight);
    if (height >= 100 && height <= 250 && weight >= 20 && weight <= 400) return true;
    Alert.alert(t('Check your height and weight.'));
    return false;
  };

  const recalculate = () => {
    if (!validBody()) return;
    if (!base.birthDate || !form.goal || !form.activityLevel) {
      Alert.alert(t('Choose a goal and activity level first.'));
      return;
    }
    const result = calculateTargets({ ...form, gender: base.gender, birthDate: base.birthDate });
    setForm({
      ...form,
      calories: String(result.calories),
      protein: String(result.protein),
      carbs: String(result.carbs),
      fat: String(result.fat),
    });
  };

  const save = async () => {
    if (!validBody()) return;
    const calories = Math.round(toNumber(form.calories));
    if (calories < 1000 || calories > 8000) {
      Alert.alert(t('Enter between 1000 and 8000 calories.'));
      return;
    }
    const weight = Math.round(toNumber(form.weight) * 10) / 10;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        name: form.name.trim(),
        height: toNumber(form.height),
        weight,
        body_fat: toNumber(form.bodyFat) || null,
        goal: form.goal || null,
        activity_level: form.activityLevel || null,
        daily_calories: calories,
        daily_protein: Math.round(toNumber(form.protein)),
        daily_carbs: Math.round(toNumber(form.carbs)),
        daily_fat: Math.round(toNumber(form.fat)),
      })
      .eq('user_id', base.userId);

    // Een nieuw gewicht komt ook in je gewichtsgeschiedenis
    let logError = null;
    if (!error && weight !== base.weight) {
      ({ error: logError } = await supabase
        .from('weight_logs')
        .upsert({ user_id: base.userId, date: localDate(), weight }, { onConflict: 'user_id,date' }));
    }
    setSaving(false);
    if (error || logError) Alert.alert(t('Something went wrong'), t('Check your internet connection.'));
    else router.back();
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>{t('← Back')}</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('Edit profile')}</Text>

        <Field label={t('Name')} value={form.name} onChange={set('name')} numeric={false} />
        <Field label={t('Height (cm)')} value={form.height} onChange={set('height')} />
        <Field label={t('Weight (kg)')} value={form.weight} onChange={set('weight')} />
        <Field label={t('Body fat % (optional)')} value={form.bodyFat} onChange={set('bodyFat')} />

        <Text style={styles.section}>{t('Goal')}</Text>
        <Choices options={GOAL_LABELS} selected={form.goal} onSelect={set('goal')} />

        <Text style={styles.section}>{t('Activity')}</Text>
        <Choices options={ACTIVITY_LABELS} selected={form.activityLevel} onSelect={set('activityLevel')} />

        <Text style={styles.section}>{t('Daily targets')}</Text>
        <TouchableOpacity style={styles.secondary} onPress={recalculate}>
          <Text style={styles.secondaryText}>{t('Recalculate from my data')}</Text>
        </TouchableOpacity>
        <Field label={t('Calories')} value={form.calories} onChange={set('calories')} />
        <Field label={t('Protein (g)')} value={form.protein} onChange={set('protein')} />
        <Field label={t('Carbs (g)')} value={form.carbs} onChange={set('carbs')} />
        <Field label={t('Fat (g)')} value={form.fat} onChange={set('fat')} />

        <TouchableOpacity style={styles.button} onPress={save} disabled={saving}>
          <Text style={styles.buttonText}>{saving ? t('Saving...') : t('Save')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  choiceTextSelected: { color: '#FFFFFF' },
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24, paddingTop: 60 },
  back: { color: colors.muted, fontSize: 16, marginBottom: 16 },
  title: { fontSize: 32, letterSpacing: -0.5, fontWeight: 'bold', color: colors.text, marginBottom: 20 },
  field: { marginBottom: 12 },
  label: { color: colors.muted, fontSize: 13, marginBottom: 6 },
  input: { backgroundColor: colors.card, borderRadius: 12, padding: 14, color: colors.text, fontSize: 16, borderWidth: 1, borderColor: colors.border },
  section: { color: colors.text, fontSize: 18, fontWeight: 'bold', marginTop: 12, marginBottom: 12 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { backgroundColor: colors.secondary, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16 },
  choiceSelected: { backgroundColor: '#22C55E' },
  choiceText: { color: colors.text, fontSize: 14 },
  secondary: { backgroundColor: colors.secondary, borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 16 },
  secondaryText: { color: colors.text, fontWeight: 'bold', fontSize: 15 },
  button: { backgroundColor: '#22C55E', borderRadius: 30, padding: 16, alignItems: 'center', marginTop: 16, marginBottom: 48 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});
