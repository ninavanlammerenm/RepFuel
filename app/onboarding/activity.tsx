import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useOnboarding } from '../../lib/OnboardingContext';
import { t, useLanguage } from '../../lib/i18n';
import { Colors, useStyles } from '../../lib/theme';

const levels = [
  {
    id: 'sedentary',
    title: 'Not very active',
    description: 'I sit most of the day and barely exercise.',
    factor: 1.2,
  },
  {
    id: 'light',
    title: 'A little active',
    description: 'I move around sometimes and exercise once or twice a week.',
    factor: 1.375,
  },
  {
    id: 'moderate',
    title: 'Pretty active',
    description: 'I work out a few times a week.',
    factor: 1.55,
  },
  {
    id: 'active',
    title: 'Very active',
    description: 'I train hard almost every day.',
    factor: 1.725,
  },
  {
    id: 'extra',
    title: 'Extremely active',
    description: 'I train hard every single day or have a very physical job.',
    factor: 1.9,
  },
];

export default function ActivityScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const { setData } = useOnboarding();
  const [selected, setSelected] = useState<string | null>(null);

  function handleContinue() {
    if (!selected) return;
    setData({ activityLevel: selected });
    router.push('/onboarding/goal');
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>{t('← Back')}</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>{t('How active')}{'\n'}{t('are you?')}</Text>
        <Text style={styles.subtitle}>{t('We use this to calculate your calories and daily targets.')}</Text>

        <ScrollView showsVerticalScrollIndicator={false}>
          {levels.map((level) => (
            <TouchableOpacity
              key={level.id}
              style={[styles.optionButton, selected === level.id && styles.optionSelected]}
              onPress={() => setSelected(level.id)}
            >
              <Text style={styles.optionTitle}>{t(level.title)}</Text>
              <Text style={styles.optionDescription}>{t(level.description)}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.bottom}>
        <TouchableOpacity
          style={[styles.continueButton, !selected && styles.buttonDisabled]}
          onPress={handleContinue}
        >
          <Text style={styles.continueText}>{t('CONTINUE')}</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>{t('Your data is private and only used to personalize your experience')}</Text>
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
    paddingBottom: 48,
    paddingTop: 100,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 24,
  },
  backText: {
    color: colors.muted,
    fontSize: 16,
  },
  content: {
    flex: 1,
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
    marginBottom: 24,
  },
  optionButton: {
    backgroundColor: colors.secondary,
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionSelected: {
    borderColor: '#22C55E',
  },
  optionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  optionDescription: {
    color: colors.muted,
    fontSize: 14,
  },
  bottom: {
    alignItems: 'center',
    gap: 16,
  },
  continueButton: {
    backgroundColor: '#22C55E',
    paddingVertical: 16,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: colors.subtle,
  },
  continueText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  footer: {
    color: colors.subtle,
    fontSize: 12,
    textAlign: 'center',
  },
});