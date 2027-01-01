import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Checkbox } from '../components/checkbox';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import { supabase } from '../lib/supabase';

import { useOnboarding } from '../lib/OnboardingContext';
import { t, useLanguage } from '../lib/i18n';
import { Colors, useColors, useStyles } from '../lib/theme';

export default function RegisterScreen() {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  useLanguage();
  const router = useRouter();
  const [name, setName] = useState('');
  const { setData } = useOnboarding();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [healthConsent, setHealthConsent] = useState(false);

  async function handleRegister() {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert(t('Please fill in all fields'));
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert(t('Passwords do not match'));
      return;
    }

    if (password.length < 8) {
      Alert.alert(t('Use a password of at least 8 characters'));
      return;
    }

    if (!agreed || !healthConsent) {
      Alert.alert(t('Tick both boxes to continue'));
      return;
    }

    setLoading(true);

    // Bewaart wanneer en waarmee iemand akkoord ging.
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { accepted_terms_at: new Date().toISOString(), terms_version: '2027-01-01', health_consent: true } },
    });

    if (signUpError) {
      Alert.alert(t('Error'), signUpError.message);
      setLoading(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (signInError) {
      Alert.alert(t('Error'), signInError.message);
    } else {
      setData({ name: name.trim() });
      router.push('/onboarding/welcome');
    }
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>{t('← Back')}</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{t('Create account')}</Text>
      <Text style={styles.subtitle}>{t('Start your fitness journey')}</Text>

      <TextInput
        style={styles.input}
        placeholder={t('Full name')}
        placeholderTextColor={colors.muted}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder={t('Email address')}
        placeholderTextColor={colors.muted}
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder={t('Password')}
        placeholderTextColor={colors.muted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        style={styles.input}
        placeholder={t('Confirm password')}
        placeholderTextColor={colors.muted}
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      <Checkbox
        checked={agreed}
        onToggle={() => setAgreed(!agreed)}
        label={t('I am 16 or older and agree to the terms of use and privacy policy')}
      />
      <Checkbox
        checked={healthConsent}
        onToggle={() => setHealthConsent(!healthConsent)}
        label={t('I give permission to process my weight, body fat and nutrition data')}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
        <TouchableOpacity onPress={() => router.push('/terms' as any)}>
          <Text style={styles.loginLink}>{t('Read the terms')}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/privacy' as any)}>
          <Text style={styles.loginLink}>{t('Read the privacy policy')}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={handleRegister}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? t('Loading...') : t('Create account')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/login')}>
        <Text style={styles.loginText}>{t('Already have an account?')}{' '}<Text style={styles.loginLink}>{t('Log in')}</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    paddingTop: 110,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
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
  title: {
    fontSize: 28, letterSpacing: -0.5,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.muted,
    marginBottom: 40,
  },
  input: {
    width: '100%',
    backgroundColor: colors.secondary,
    color: colors.text,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#22C55E',
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 30,
    marginTop: 8,
    marginBottom: 24,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginText: {
    color: colors.muted,
    fontSize: 14,
  },
  loginLink: {
    color: colors.greenText,
    fontWeight: 'bold',
  },
});