import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * A −/+ stepper in the Editorial style (tokens v1.1 §components.stepper):
 * 56 px tall, soft ink tint, radius 10, label in micro above the control.
 */
export function Stepper({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  format = (n: number) => String(n),
  testID,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (n: number) => string;
  testID?: string;
}) {
  const { colors, type } = useTheme();
  const atMin = value <= min;
  const atMax = value >= max;

  return (
    <View style={{ flex: 1 }}>
      <Text style={[type.micro, { color: colors.faint, marginBottom: space.sm }]}>{label}</Text>
      <View style={[styles.box, { backgroundColor: colors.stepperBg }]}>
        <Pressable
          testID={testID ? `${testID}-minus` : undefined}
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label.toLowerCase()}`}
          accessibilityState={{ disabled: atMin }}
          disabled={atMin}
          hitSlop={8}
          onPress={() => onChange(Math.max(min, value - step))}
          style={styles.button}
        >
          <Text style={[type.headline, { color: colors.ink, opacity: atMin ? 0.25 : 1 }]}>−</Text>
        </Pressable>

        <Text
          testID={testID ? `${testID}-value` : undefined}
          style={[type.headline, styles.value, { color: colors.ink }]}
        >
          {format(value)}
        </Text>

        <Pressable
          testID={testID ? `${testID}-plus` : undefined}
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label.toLowerCase()}`}
          accessibilityState={{ disabled: atMax }}
          disabled={atMax}
          hitSlop={8}
          onPress={() => onChange(Math.min(max, value + step))}
          style={styles.button}
        >
          <Text style={[type.headline, { color: colors.ink, opacity: atMax ? 0.25 : 1 }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: radius.sm,
    paddingHorizontal: space.xs,
  },
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  value: { flex: 1, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
