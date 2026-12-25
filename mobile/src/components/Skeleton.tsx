import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { radius } from '../theme/tokens';
import { useTheme } from '../theme/ThemeProvider';

/**
 * A quiet pulsing block used by the Home and Add skeletons while data loads.
 * Uses the hairline colour so it disappears into the editorial paper.
 */
export function Skeleton({
  width = '100%',
  height = 16,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[styles.block, { width, height, backgroundColor: colors.line, opacity }, style]}
    />
  );
}

const styles = StyleSheet.create({
  block: { borderRadius: radius.sm },
});
