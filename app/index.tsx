import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../lib/supabase';
import { t, useLanguage } from '../lib/i18n';
import { ThemePicker } from '../components/theme-picker';
import { LanguagePicker } from '../components/language-picker';
import { Colors, useStyles } from '../lib/theme';

export default function StartScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();

  // Al ingelogd? Dan direct door naar de app.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace('/(tabs)');
    });
  }, [router]);

  return (
    <View style={styles.container}>

      <Text style={styles.logo}>RepFuel</Text>
      <Text style={styles.tagline}>{t('Train. Eat. Progress.')}</Text>

      <TouchableOpacity
        style={styles.buttonLogin}
        onPress={() => router.push('/login')}
      >
        <Text style={styles.buttonText}>{t('Log in')}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.buttonRegister}
        onPress={() => router.push('/register')}
      >
        <Text style={styles.buttonRegisterText}>{t('Create account')}</Text>
      </TouchableOpacity>

      <View style={styles.language}>
        <LanguagePicker />
        <ThemePicker />
      </View>

    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  buttonRegisterText: { color: colors.text, fontSize: 16, fontWeight: 'bold' },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  language: {
    marginTop: 40,
  },
  logo: {
    fontSize: 48, letterSpacing: -0.5,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: colors.muted,
    marginBottom: 60,
  },
  buttonLogin: {
    backgroundColor: '#22C55E',
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 30,
    marginBottom: 16,
  },
  buttonRegister: {
    backgroundColor: colors.secondary,
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 30,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});