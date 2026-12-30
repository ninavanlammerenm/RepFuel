import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

const SIZE = 196;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

export function CalorieRing({ eaten, target, value, label }: { eaten: number; target: number; value: number; label: string }) {
  const progress = target > 0 ? Math.min(eaten / target, 1) : 0;

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE}>
        <Defs>
          <LinearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#4ADE80" />
            <Stop offset="1" stopColor="#16A34A" />
          </LinearGradient>
        </Defs>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} stroke="#2D3748" strokeWidth={STROKE} fill="none" />
        {progress > 0 && (
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="url(#ring)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${LENGTH}`}
            strokeDashoffset={LENGTH * (1 - progress)}
            fill="none"
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        )}
      </Svg>
      <View style={styles.center}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  center: { position: 'absolute', alignItems: 'center' },
  value: { color: '#FFFFFF', fontSize: 44, fontWeight: 'bold', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  label: { color: '#9CA3AF', fontSize: 13 },
});
