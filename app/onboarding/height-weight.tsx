import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { useOnboarding } from '../../lib/OnboardingContext';
import { t, useLanguage } from '../../lib/i18n';
import { Colors, useColors, useStyles } from '../../lib/theme';

export default function HeightWeightScreen() {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  useLanguage();
  const router = useRouter();
  const { setData } = useOnboarding();
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  const isComplete = height && weight;

  function handleContinue() {
    if (!isComplete) return;
    setData({ height, weight });
    router.push('/onboarding/activity');
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>{t('← Back')}</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={styles.title}>{t('Your')}{'\n'}{t('measurements')}</Text>
          <Text style={styles.subtitle}>{t('We use this to calculate your calories and daily targets.')}</Text>

          <Text style={styles.label}>{t('Height (cm)')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('e.g. 180')}
            placeholderTextColor={colors.muted}
            keyboardType="numeric"
            value={height}
            onChangeText={setHeight}
            maxLength={3}
          />

          <Text style={styles.label}>{t('Weight (kg)')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('e.g. 75')}
            placeholderTextColor={colors.muted}
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
            maxLength={5}
          />
        </View>

        <View style={styles.bottom}>
          <TouchableOpacity
            style={[styles.continueButton, !isComplete && styles.buttonDisabled]}
            onPress={handleContinue}
          >
            <Text style={styles.continueText}>{t('CONTINUE')}</Text>
          </TouchableOpacity>

          <Text style={styles.footer}>{t('Your data is private and only used to personalize your experience')}</Text>
        </View>
      </View>
    </TouchableWithoutFeedback>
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
  label: {
    color: colors.muted,
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    width: '100%',
    backgroundColor: colors.secondary,
    color: colors.text,
    padding: 16,
    borderRadius: 12,
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 24,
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