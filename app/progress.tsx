import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRecords } from '../lib/useRecords';
import { locale, t, useLanguage } from '../lib/i18n';
import { LineChart } from '../components/line-chart';
import { Colors, useStyles } from '../lib/theme';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });

export default function ProgressScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams();
  const name = Array.isArray(params.name) ? params.name[0] : params.name;
  const history = useRecords().find((record) => record.name === name)?.history ?? [];

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>{t('← Back')}</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{name}</Text>
        <Text style={styles.subtitle}>{t('Heaviest set per workout (kg)')}</Text>

        {history.length > 0 && (
          <>
            <View style={styles.card}>
              <LineChart points={history} />
            </View>

            {[...history].reverse().map((point) => (
              <View key={point.date} style={styles.row}>
                <Text style={styles.rowDate}>{formatDate(point.date)}</Text>
                <Text style={styles.rowWeight}>{point.weight} kg</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24, paddingTop: 60 },
  back: { color: colors.muted, fontSize: 16, marginBottom: 16 },
  title: { fontSize: 32, letterSpacing: -0.5, fontWeight: 'bold', color: colors.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: colors.muted, marginBottom: 20 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  rowDate: { color: colors.muted, fontSize: 15 },
  rowWeight: { color: colors.text, fontSize: 15, fontWeight: 'bold' },
});
