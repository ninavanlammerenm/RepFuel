import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useOnboarding } from '../../lib/OnboardingContext';
import { ageInYears, MIN_AGE } from '../../lib/age';
import { t, useLanguage } from '../../lib/i18n';
import { Colors, useStyles } from '../../lib/theme';

const days = Array.from({ length: 31 }, (_, i) => i + 1);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const years = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i);

export default function AgeScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const { setData } = useOnboarding();
  const [day, setDay] = useState<number | null>(null);
  const [month, setMonth] = useState<string | null>(null);
  const [year, setYear] = useState<number | null>(null);

  const isComplete = day && month && year;

  function handleContinue() {
    if (!isComplete) return;
    if (ageInYears(year, months.indexOf(month), day) < MIN_AGE) {
      Alert.alert(t('You must be at least 16 to use RepFuel'));
      return;
    }
    setData({ birthDate: `${day} ${month} ${year}` });
    router.push('/onboarding/height-weight');
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>{t('← Back')}</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>{t('When were')}{'\n'}{t('you born?')}</Text>
        <Text style={styles.subtitle}>{t('We use this to calculate your calories and daily targets.')}</Text>

        <View style={styles.pickerRow}>
          <View style={styles.pickerColumn}>
            <Text style={styles.pickerLabel}>{t('Day')}</Text>
            <ScrollView style={styles.picker} showsVerticalScrollIndicator={false}>
              {days.map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[styles.pickerItem, day === d && styles.pickerItemSelected]}
                  onPress={() => setDay(d)}
                >
                  <Text style={[styles.pickerText, day === d && styles.pickerTextSelected]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.pickerColumn}>
            <Text style={styles.pickerLabel}>{t('Month')}</Text>
            <ScrollView style={styles.picker} showsVerticalScrollIndicator={false}>
              {months.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.pickerItem, month === m && styles.pickerItemSelected]}
                  onPress={() => setMonth(m)}
                >
                  <Text style={[styles.pickerText, month === m && styles.pickerTextSelected]}>{t(m)}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.pickerColumn}>
            <Text style={styles.pickerLabel}>{t('Year')}</Text>
            <ScrollView style={styles.picker} showsVerticalScrollIndicator={false}>
              {years.map((y) => (
                <TouchableOpacity
                  key={y}
                  style={[styles.pickerItem, year === y && styles.pickerItemSelected]}
                  onPress={() => setYear(y)}
                >
                  <Text style={[styles.pickerText, year === y && styles.pickerTextSelected]}>{y}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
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
  pickerRow: {
    flexDirection: 'row',
    gap: 12,
  },
  pickerColumn: {
    flex: 1,
  },
  pickerLabel: {
    color: colors.muted,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 8,
  },
  picker: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    height: 180,
  },
  pickerItem: {
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  pickerItemSelected: {
    backgroundColor: '#22C55E',
  },
  pickerText: {
    color: colors.muted,
    fontSize: 15,
  },
  pickerTextSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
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