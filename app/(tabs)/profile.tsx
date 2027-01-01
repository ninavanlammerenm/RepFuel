import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, Share } from 'react-native';
import { exportMyData } from '../../lib/export-data';
import { supabase } from '../../lib/supabase';
import { useProfile } from '../../lib/useProfile';
import { useRecords } from '../../lib/useRecords';
import { locale, t, useLanguage } from '../../lib/i18n';
import { GOAL_LABELS } from '../../lib/targets';
import { ThemePicker } from '../../components/theme-picker';
import { LanguagePicker } from '../../components/language-picker';
import { IconBadge } from '../../components/icon';
import { Colors, useStyles } from '../../lib/theme';

export default function ProfileScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { profile, email } = useProfile();
  const records = useRecords();
  const birthYear = parseInt(profile?.birth_date?.split(' ')[2] ?? '');
  const show = (value: string | number | null | undefined, unit = '') =>
    value === null || value === undefined || value === '' ? '-' : `${value}${unit}`;

  async function logOut() {
    await supabase.auth.signOut({ scope: 'local' });
    router.replace('/');
  }

  async function exportData() {
    setExporting(true);
    try {
      await Share.share({ message: await exportMyData() });
    } catch {
      Alert.alert(t('Something went wrong, try again.'));
    }
    setExporting(false);
  }

  async function deleteAccount() {
    setDeleting(true);
    const { error } = await supabase.rpc('delete_own_account');
    if (error) {
      setDeleting(false);
      Alert.alert(t('Could not delete account'), error.message);
      return;
    }
    await logOut();
  }

  function confirmDelete() {
    Alert.alert(
      t('Delete account?'),
      t('Your account and all your data will be permanently deleted. This cannot be undone.'),
      [
        { text: t('Cancel'), style: 'cancel' },
        { text: t('Delete'), style: 'destructive', onPress: deleteAccount },
      ],
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>{t('Profile')}</Text>

        <View style={styles.avatarCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(profile?.name || 'R').charAt(0).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.name}>{profile?.name || t('RepFuel User')}</Text>
            <Text style={styles.email}>{email}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>{t('Personal info')}</Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{t('Age')}</Text>
            <Text style={styles.infoValue}>{show(birthYear ? new Date().getFullYear() - birthYear : null)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{t('Height')}</Text>
            <Text style={styles.infoValue}>{show(profile?.height, ' cm')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{t('Weight')}</Text>
            <Text style={styles.infoValue}>{show(profile?.weight, ' kg')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{t('Goal')}</Text>
            <Text style={styles.infoValue}>{profile?.goal ? t(GOAL_LABELS[profile.goal] ?? profile.goal) : '-'}</Text>
          </View>
        </View>

        <TouchableOpacity style={[styles.infoCard, styles.infoRow]} onPress={() => router.push('/edit-profile' as any)}>
          <View style={styles.labelRow}>
            <IconBadge name="create-outline" size={28} />
            <Text style={styles.infoLabel}>{t('Edit profile and goals')}</Text>
          </View>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>{t('Daily targets')}</Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.labelRow}>
              <IconBadge name="flame" color="#22C55E" size={28} />
              <Text style={styles.infoLabel}>{t('Calories')}</Text>
            </View>
            <Text style={styles.infoValue}>{show(profile?.daily_calories, ' kcal')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <View style={styles.labelRow}>
              <IconBadge name="barbell" color="#22C55E" size={28} />
              <Text style={styles.infoLabel}>{t('Protein')}</Text>
            </View>
            <Text style={styles.infoValue}>{show(profile?.daily_protein, ' g')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <View style={styles.labelRow}>
              <IconBadge name="leaf" color="#3B82F6" size={28} />
              <Text style={styles.infoLabel}>{t('Carbs')}</Text>
            </View>
            <Text style={styles.infoValue}>{show(profile?.daily_carbs, ' g')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <View style={styles.labelRow}>
              <IconBadge name="water" color="#F59E0B" size={28} />
              <Text style={styles.infoLabel}>{t('Fat')}</Text>
            </View>
            <Text style={styles.infoValue}>{show(profile?.daily_fat, ' g')}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>{t('Personal records')}</Text>

        <View style={styles.infoCard}>
          {records.length === 0 && (
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>{t('Finish a workout with weights to see your records.')}</Text>
            </View>
          )}
          {records.map((record, index) => (
            <View key={record.name}>
              {index > 0 && <View style={styles.divider} />}
              <TouchableOpacity
                style={styles.infoRow}
                onPress={() => router.push({ pathname: '/progress' as any, params: { name: record.name } })}
              >
                <View>
                  <Text style={styles.infoLabel}>{record.name}</Text>
                  <Text style={styles.infoValue}>
                    {new Date(record.date).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                </View>
                <Text style={styles.infoValue}>{record.weight}{' '}{t('kg ×')}{' '}{record.reps}  <Text style={styles.arrow}>→</Text></Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>{t('Progress')}</Text>

        <View style={styles.infoCard}>
          {[
            { label: 'Body weight', icon: 'scale-outline' as const, route: '/weight' },
            { label: 'Calendar', icon: 'calendar-outline' as const, route: '/calendar' },
            { label: 'Achievements', icon: 'trophy-outline' as const, route: '/achievements' },
          ].map((item) => (
            <TouchableOpacity key={item.route} style={styles.infoRow} onPress={() => router.push(item.route as any)}>
              <View style={styles.labelRow}>
                <IconBadge name={item.icon} size={28} />
                <Text style={styles.infoLabel}>{t(item.label)}</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>{t('Language')}</Text>
        <LanguagePicker />

        <Text style={styles.sectionTitle}>{t('Appearance')}</Text>
        <ThemePicker />

        <Text style={styles.sectionTitle}>{t('About')}</Text>

        <View style={styles.infoCard}>
          <TouchableOpacity style={styles.infoRow} onPress={() => router.push('/privacy' as any)}>
            <View style={styles.labelRow}>
              <IconBadge name="lock-closed-outline" size={28} />
              <Text style={styles.infoLabel}>{t('Privacy')}</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.infoRow} onPress={() => router.push('/terms' as any)}>
            <View style={styles.labelRow}>
              <IconBadge name="document-text-outline" size={28} />
              <Text style={styles.infoLabel}>{t('Terms of use')}</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.infoRow} onPress={exportData} disabled={exporting}>
            <View style={styles.labelRow}>
              <IconBadge name="download-outline" size={28} />
              <Text style={styles.infoLabel}>{exporting ? t('Exporting...') : t('Export my data')}</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={logOut}
        >
          <Text style={styles.logoutText}>{t('Log out')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={confirmDelete} disabled={deleting}>
          <Text style={styles.deleteText}>{deleting ? t('Deleting...') : t('Delete account')}</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 32, letterSpacing: -0.5,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 24,
  },
  avatarCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16, borderWidth: 1, borderColor: colors.border,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: colors.muted,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 4,
    marginBottom: 24, borderWidth: 1, borderColor: colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  infoLabel: {
    fontSize: 15,
    color: colors.text,
  },
  infoValue: {
    fontSize: 15,
    color: colors.muted,
  },
  arrow: {
    color: colors.greenText,
    fontSize: 18,
  },
  divider: {
    height: 1,
    backgroundColor: colors.secondary,
    marginHorizontal: 16,
  },
  logoutButton: {
    backgroundColor: colors.card,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F87171',
  },
  deleteButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 40,
  },
  deleteText: {
    color: colors.redText,
    fontSize: 14,
  },
  logoutText: {
    color: colors.redText,
    fontSize: 16,
    fontWeight: 'bold',
  },
});