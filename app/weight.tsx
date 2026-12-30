import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { LineChart } from '../components/line-chart';
import { localDate } from '../lib/date';
import { locale, t, useLanguage } from '../lib/i18n';
import { toNumber } from '../lib/number';
import { supabase } from '../lib/supabase';
import { Icon } from '../components/icon';
import { Colors, useColors, useStyles } from '../lib/theme';

type Entry = { id: string; date: string; weight: number };

// 'jjjj-mm-dd' als leesbare datum, zonder verschuiving door tijdzones
function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function WeightScreen() {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  useLanguage();
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase
      .from('weight_logs')
      .select('id, date, weight')
      .eq('user_id', user.id)
      .order('date', { ascending: true });
    if (error) Alert.alert(t('Something went wrong'), t('Check your internet connection.'));
    else setEntries((data ?? []).map((row) => ({ ...row, weight: Number(row.weight) })));
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  // Het profielgewicht volgt altijd de nieuwste meting
  const updateProfile = async (userId: string) => {
    const { data } = await supabase
      .from('weight_logs')
      .select('weight')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(1);
    if (data?.[0]) await supabase.from('profiles').update({ weight: Number(data[0].weight) }).eq('user_id', userId);
  };

  const save = async () => {
    const weight = Math.round(toNumber(input) * 10) / 10;
    if (weight < 20 || weight > 400) {
      Alert.alert(t('Enter a weight between 20 and 400 kg.'));
      return;
    }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      // Eén meting per dag: opnieuw opslaan overschrijft die van vandaag
      const { error } = await supabase
        .from('weight_logs')
        .upsert({ user_id: user.id, date: localDate(), weight }, { onConflict: 'user_id,date' });
      if (error) {
        Alert.alert(t('Something went wrong'), t('Check your internet connection.'));
      } else {
        setInput('');
        await updateProfile(user.id);
        await load();
      }
    }
    setSaving(false);
  };

  const remove = (entry: Entry) => {
    Alert.alert(t('Delete this entry?'), `${formatDate(entry.date)} · ${entry.weight} kg`, [
      { text: t('Cancel'), style: 'cancel' },
      {
        text: t('Delete'),
        style: 'destructive',
        onPress: async () => {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return;
          const { error } = await supabase.from('weight_logs').delete().eq('id', entry.id);
          if (error) Alert.alert(t('Something went wrong'), t('Check your internet connection.'));
          await updateProfile(user.id);
          await load();
        },
      },
    ]);
  };

  const change = entries.length > 1
    ? Math.round((entries[entries.length - 1].weight - entries[0].weight) * 10) / 10
    : null;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>{t('← Back')}</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('Body weight')}</Text>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder={t("Today's weight (kg)")}
            placeholderTextColor={colors.subtle}
            keyboardType="decimal-pad"
            maxLength={5}
            value={input}
            onChangeText={setInput}
          />
          <TouchableOpacity style={styles.button} onPress={save} disabled={saving}>
            <Text style={styles.buttonText}>{saving ? t('Saving...') : t('Save')}</Text>
          </TouchableOpacity>
        </View>

        {entries.length === 0 && <Text style={styles.empty}>{t('Log your weight to see your progress.')}</Text>}

        {entries.length > 0 && (
          <View style={styles.card}>
            <LineChart points={entries} />
            {change !== null && (
              <Text style={styles.change}>
                {t('Since your first entry: {change} kg', { change: change > 0 ? `+${change}` : change })}
              </Text>
            )}
          </View>
        )}

        {[...entries].reverse().map((entry) => (
          <View key={entry.id} style={styles.row}>
            <Text style={styles.rowDate}>{formatDate(entry.date)}</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowWeight}>{entry.weight} kg</Text>
              <TouchableOpacity onPress={() => remove(entry)} hitSlop={12}>
                <Icon name="close" color={colors.subtle} />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24, paddingTop: 60 },
  back: { color: colors.muted, fontSize: 16, marginBottom: 16 },
  title: { fontSize: 32, letterSpacing: -0.5, fontWeight: 'bold', color: colors.text, marginBottom: 20 },
  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  input: { flex: 1, minWidth: 0, backgroundColor: colors.card, borderRadius: 12, padding: 14, color: colors.text, fontSize: 16, borderWidth: 1, borderColor: colors.border },
  button: { backgroundColor: '#22C55E', borderRadius: 12, paddingHorizontal: 20, justifyContent: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  empty: { color: colors.muted, fontSize: 14, textAlign: 'center', marginTop: 24 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  change: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  rowDate: { color: colors.muted, fontSize: 15 },
  rowRight: { flexDirection: 'row', gap: 16 },
  rowWeight: { color: colors.text, fontSize: 15, fontWeight: 'bold' },
  remove: { color: colors.subtle, fontSize: 15 },
});
