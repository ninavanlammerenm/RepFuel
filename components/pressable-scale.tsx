import { ReactNode, useState } from 'react';
import { Animated, Pressable, StyleProp, ViewStyle } from 'react-native';

// Knop die een klein beetje indrukt als je hem aanraakt.
export function PressableScale({ onPress, style, children }: {
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const [scale] = useState(() => new Animated.Value(1));
  const animate = (toValue: number) =>
    Animated.spring(scale, { toValue, speed: 40, bounciness: 4, useNativeDriver: true }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animate(0.97)}
      onPressOut={() => animate(1)}
      accessibilityRole="button"
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
