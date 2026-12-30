import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useOnboarding } from '../../lib/OnboardingContext';
import { t, useLanguage } from '../../lib/i18n';
import { Colors, useStyles } from '../../lib/theme';

export default function GenderScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const { setData } = useOnboarding();
  const [selected, setSelected] = useState<string | null>(null);

  const options = ['Male', 'Female', 'Other'];

  function handleContinue() {
    if (!selected) return;
    setData({ gender: selected });
    router.push('/onboarding/age');
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>{t('← Back')}</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>{t('What\'s your')}{'\n'}{t('gender?')}</Text>
        <Text style={styles.subtitle}>{t('We use this to calculate your calories and daily targets.')}</Text>

        {options.map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.optionButton, selected === option && styles.optionSelected]}
            onPress={() => setSelected(option)}
          >
            <Text style={styles.optionText}>{t(option).toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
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
    justifyContent: 'center',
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
    marginBottom: 32,
  },
  optionButton: {
    backgroundColor: colors.secondary,
    paddingVertical: 18,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionSelected: {
    borderColor: '#22C55E',
  },
  optionText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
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