import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRecords } from '../lib/useRecords';
import { locale, t, useLanguage } from '../lib/i18n';
import { LineChart } from '../components/line-chart';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });

export default function ProgressScreen() {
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1117', paddingHorizontal: 24, paddingTop: 60 },
  back: { color: '#9CA3AF', fontSize: 16, marginBottom: 16 },
  title: { fontSize: 32, letterSpacing: -0.5, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#9CA3AF', marginBottom: 20 },
  card: { backgroundColor: '#1C2333', borderRadius: 16, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#2D3748' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#1C2333',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: '#2D3748',
  },
  rowDate: { color: '#9CA3AF', fontSize: 15 },
  rowWeight: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
});
