import { toNumber } from '../../lib/number';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useOnboarding } from '../../lib/OnboardingContext';
import { supabase } from '../../lib/supabase';
import { t, useLanguage } from '../../lib/i18n';
import { calculateTargets } from '../../lib/targets';
import { Colors, useStyles } from '../../lib/theme';

export default function ResultsScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const { data } = useOnboarding();
  const [loading, setLoading] = useState(false);
  const [targets, setTargets] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });

  useEffect(() => {
    const result = calculateTargets(data);
    setTargets(result);
  }, []);

  async function handleFinish() {
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    if (!userId) {
      Alert.alert(t('Error'), t('Not logged in'));
      setLoading(false);
      return;
    }

    const { error } = await supabase.from('profiles').upsert({
      user_id: userId,
      name: data.name,
      gender: data.gender,
      birth_date: data.birthDate,
      height: toNumber(data.height),
      weight: toNumber(data.weight),
      activity_level: data.activityLevel,
      goal: data.goal,
      daily_calories: targets.calories,
      daily_protein: targets.protein,
      daily_carbs: targets.carbs,
      daily_fat: targets.fat,
      body_fat: data.bodyFat ? toNumber(data.bodyFat) : null,
    }, { onConflict: 'user_id' });

    setLoading(false);

    if (error) {
      Alert.alert(t('Error'), error.message);
    } else {
      router.replace('/(tabs)');
    }
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('Your daily')}{'\n'}{t('targets')}</Text>
        <Text style={styles.subtitle}>{t('Based on your data, here\'s what you should aim for every day:')}</Text>

        {data.bodyFat && toNumber(data.bodyFat) > 0 && (
          <Text style={styles.methodNote}>{t('Calculated using Katch-McArdle (body fat %)')}</Text>
        )}

        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t('Calories')}</Text>
          <Text style={styles.cardValue}>{targets.calories} kcal</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t('Protein')}</Text>
          <Text style={styles.cardValue}>{targets.protein} g</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t('Carbs')}</Text>
          <Text style={styles.cardValue}>{targets.carbs} g</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t('Fat')}</Text>
          <Text style={styles.cardValue}>{targets.fat} g</Text>
        </View>

        <Text style={styles.note}>{t('You can always adjust this later in your profile.')}</Text>
      </ScrollView>

      <View style={styles.bottom}>
        <TouchableOpacity
          style={styles.button}
          onPress={handleFinish}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? t('Saving...') : t('LET\'S GO →')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingTop: 100,
    paddingBottom: 48,
  },
  content: {
    paddingBottom: 24,
  },
  title: {
    fontSize: 40, letterSpacing: -0.5,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: colors.muted,
    marginBottom: 16,
  },
  methodNote: {
    fontSize: 13,
    color: colors.greenText,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#22C55E',
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cardValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  note: {
    color: colors.subtle,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  bottom: {
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#22C55E',
    paddingVertical: 16,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});