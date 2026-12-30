import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { useRecords } from '../lib/useRecords';
import { locale, t, useLanguage } from '../lib/i18n';

const HEIGHT = 220;
const LEFT = 40;
const PAD = 14;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });

export default function ProgressScreen() {
  useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams();
  const name = Array.isArray(params.name) ? params.name[0] : params.name;
  const history = useRecords().find((record) => record.name === name)?.history ?? [];

  // 24px schermrand en 12px kaartrand aan beide kanten
  const width = useWindowDimensions().width - 72;
  const weights = history.map((point) => point.weight);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const x = (i: number) =>
    history.length === 1 ? (LEFT + width) / 2 : LEFT + PAD + (i / (history.length - 1)) * (width - LEFT - 2 * PAD);
  const y = (weight: number) =>
    max === min ? HEIGHT / 2 : PAD + ((max - weight) / (max - min)) * (HEIGHT - 2 * PAD);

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
              <Svg width={width} height={HEIGHT}>
                {(max === min ? [max] : [max, min]).map((weight) => (
                  <Line key={`line${weight}`} x1={LEFT} x2={width} y1={y(weight)} y2={y(weight)} stroke="#374151" />
                ))}
                {(max === min ? [max] : [max, min]).map((weight) => (
                  <SvgText key={`label${weight}`} x={0} y={y(weight) + 4} fill="#9CA3AF" fontSize={12}>
                    {weight}
                  </SvgText>
                ))}
                <Polyline
                  points={history.map((point, i) => `${x(i)},${y(point.weight)}`).join(' ')}
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth={3}
                />
                {history.map((point, i) => (
                  <Circle key={point.date} cx={x(i)} cy={y(point.weight)} r={5} fill="#22C55E" />
                ))}
              </Svg>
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
  container: { flex: 1, backgroundColor: '#111827', paddingHorizontal: 24, paddingTop: 60 },
  back: { color: '#9CA3AF', fontSize: 16, marginBottom: 16 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#9CA3AF', marginBottom: 20 },
  card: { backgroundColor: '#1F2937', borderRadius: 16, padding: 12, marginBottom: 16 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  rowDate: { color: '#9CA3AF', fontSize: 15 },
  rowWeight: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
});
