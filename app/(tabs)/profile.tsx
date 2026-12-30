import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useProfile } from '../../lib/useProfile';
import { useRecords } from '../../lib/useRecords';

export default function ProfileScreen() {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const { profile, email } = useProfile();
  const records = useRecords();
  const birthYear = parseInt(profile?.birth_date?.split(' ')[2] ?? '');
  const show = (value: string | number | null | undefined, unit = '') =>
    value === null || value === undefined || value === '' ? '-' : `${value}${unit}`;

  async function logOut() {
    await supabase.auth.signOut({ scope: 'local' });
    router.replace('/');
  }

  async function deleteAccount() {
    setDeleting(true);
    const { error } = await supabase.rpc('delete_own_account');
    if (error) {
      setDeleting(false);
      Alert.alert('Could not delete account', error.message);
      return;
    }
    await logOut();
  }

  function confirmDelete() {
    Alert.alert(
      'Delete account?',
      'Your account and all your data will be permanently deleted. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: deleteAccount },
      ],
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>Profile</Text>

        <View style={styles.avatarCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(profile?.name || 'R').charAt(0).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.name}>{profile?.name || 'RepFuel User'}</Text>
            <Text style={styles.email}>{email}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Personal info</Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Age</Text>
            <Text style={styles.infoValue}>{show(birthYear ? new Date().getFullYear() - birthYear : null)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Height</Text>
            <Text style={styles.infoValue}>{show(profile?.height, ' cm')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Weight</Text>
            <Text style={styles.infoValue}>{show(profile?.weight, ' kg')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Goal</Text>
            <Text style={styles.infoValue}>{show(profile?.goal)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Daily targets</Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>🔥 Calories</Text>
            <Text style={styles.infoValue}>{show(profile?.daily_calories, ' kcal')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>🥩 Protein</Text>
            <Text style={styles.infoValue}>{show(profile?.daily_protein, ' g')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>🍚 Carbs</Text>
            <Text style={styles.infoValue}>{show(profile?.daily_carbs, ' g')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>🥑 Fat</Text>
            <Text style={styles.infoValue}>{show(profile?.daily_fat, ' g')}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Personal records</Text>

        <View style={styles.infoCard}>
          {records.length === 0 && (
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>Finish a workout with weights to see your records.</Text>
            </View>
          )}
          {records.map((record, index) => (
            <View key={record.name}>
              {index > 0 && <View style={styles.divider} />}
              <View style={styles.infoRow}>
                <View>
                  <Text style={styles.infoLabel}>{record.name}</Text>
                  <Text style={styles.infoValue}>
                    {new Date(record.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                </View>
                <Text style={styles.infoValue}>{record.weight} kg × {record.reps}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Settings</Text>

        <View style={styles.infoCard}>
          <TouchableOpacity style={styles.infoRow}>
            <Text style={styles.infoLabel}>🔔 Notifications</Text>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.infoRow}>
            <Text style={styles.infoLabel}>🌍 Language</Text>
            <Text style={styles.infoValue}>English</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.infoRow} onPress={() => router.push('/privacy' as any)}>
            <Text style={styles.infoLabel}>🔒 Privacy</Text>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={logOut}
        >
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={confirmDelete} disabled={deleting}>
          <Text style={styles.deleteText}>{deleting ? 'Deleting...' : 'Delete account'}</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 24,
  },
  avatarCard: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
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
    color: '#FFFFFF',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 4,
    marginBottom: 24,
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
    color: '#FFFFFF',
  },
  infoValue: {
    fontSize: 15,
    color: '#9CA3AF',
  },
  arrow: {
    color: '#22C55E',
    fontSize: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#374151',
    marginHorizontal: 16,
  },
  logoutButton: {
    backgroundColor: '#1F2937',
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
    color: '#F87171',
    fontSize: 14,
  },
  logoutText: {
    color: '#F87171',
    fontSize: 16,
    fontWeight: 'bold',
  },
});