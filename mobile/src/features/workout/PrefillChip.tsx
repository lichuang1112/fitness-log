import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { Workout } from '../../api/workouts';
import { radius, space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * MO-06 — the smart-prefill chip.
 *
 * "Last: 3×10 @ 60 kg · Use" — tapping it copies sets, reps and weight from the last
 * session of the exercise that was typed. Renders nothing when there is no history.
 */
export function PrefillChip({
  workout,
  onUse,
}: {
  workout: Workout | null;
  onUse: () => void;
}) {
  const { colors, type } = useTheme();
  if (!workout) return null;

  return (
    <Pressable
      testID="prefill-chip"
      accessibilityRole="button"
      accessibilityLabel={`Last time ${workout.sets} sets of ${workout.reps} at ${workout.weightKg} kilograms. Use these numbers.`}
      onPress={onUse}
      hitSlop={8}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: colors.accentSoft, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={[type.small, { color: colors.ink }]} numberOfLines={1}>
        Last: {workout.sets}×{workout.reps} @ {workout.weightKg} kg
        <Text style={{ fontWeight: '700' }}>  ·  Use</Text>
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    paddingVertical: 8,
    marginTop: space.sm,
  },
});
