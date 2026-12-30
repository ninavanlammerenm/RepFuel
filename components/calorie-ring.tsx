import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Colors, useColors, useStyles } from '../lib/theme';

const SIZE = 196;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function CalorieRing({ eaten, target, value, label }: { eaten: number; target: number; value: number; label: string }) {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  const progress = target > 0 ? Math.min(eaten / target, 1) : 0;
  const [filled] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(filled, {
      toValue: progress,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress, filled]);

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE}>
        <Defs>
          <LinearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#4ADE80" />
            <Stop offset="1" stopColor="#16A34A" />
          </LinearGradient>
        </Defs>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} stroke={colors.border} strokeWidth={STROKE} fill="none" />
        {progress > 0 && (
          <AnimatedCircle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="url(#ring)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${LENGTH}`}
            strokeDashoffset={filled.interpolate({ inputRange: [0, 1], outputRange: [LENGTH, 0] })}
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

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  center: { position: 'absolute', alignItems: 'center' },
  value: { color: colors.text, fontSize: 44, fontWeight: 'bold', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  label: { color: colors.muted, fontSize: 13 },
});
