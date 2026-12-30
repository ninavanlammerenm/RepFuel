import { useEffect, useState } from 'react';
import { Animated, Easing, StyleProp, ViewStyle } from 'react-native';

// Balk die vloeiend naar zijn nieuwe breedte groeit (0 tot 100 procent).
export function AnimatedFill({ percent, style }: { percent: number; style?: StyleProp<ViewStyle> }) {
  const [value] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(value, {
      toValue: Math.max(0, Math.min(percent || 0, 100)),
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [percent, value]);

  const width = value.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  return <Animated.View style={[style, { width }]} />;
}
