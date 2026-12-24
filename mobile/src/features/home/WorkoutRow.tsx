import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Workout } from '../../api/workouts';
import { dayParts } from '../../lib/dates';
import { formatNumber, sessionLine, sessionVolume } from '../../lib/format';
import { space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * One session in the Home list: date column, exercise + "4 × 12 @ 60 kg",
 * session volume right-aligned, chevron. The whole row is the touch target.
 */
export function WorkoutRow({
  workout,
  onPress,
}: {
  workout: Workout;
  onPress: () => void;
}) {
  const { colors, type } = useTheme();
  const day = dayParts(workout.performedAt);
  const volume = sessionVolume(workout);

  return (
    <Pressable
      testID={`workout-row-${workout.id}`}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${workout.exerciseName}, ${sessionLine(workout)}, ${formatNumber(volume)} kilograms, ${workout.performedAt}`}
      style={({ pressed }) => [styles.row, { borderBottomColor: colors.line, opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={styles.dateCol}>
        <Text style={[type.micro, { color: colors.faint }]}>{day.weekday}</Text>
        <Text style={[type.headline, { color: colors.ink, fontWeight: '600' }]}>{day.day}</Text>
      </View>

      <View style={styles.body}>
        <Text style={[type.body, { color: colors.ink, fontWeight: '600' }]} numberOfLines={1}>
          {workout.exerciseName}
        </Text>
        <Text style={[type.small, { color: colors.muted, marginTop: 2 }]} numberOfLines={1}>
          {sessionLine(workout)}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[type.small, { color: colors.ink, fontWeight: '700' }]}>
          {formatNumber(volume)}
        </Text>
        <Ionicons name="chevron-forward" size={14} color={colors.faint} style={{ marginLeft: 4 }} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space.md,
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dateCol: { width: 46 },
  body: { flex: 1, paddingRight: space.sm },
  right: { flexDirection: 'row', alignItems: 'center' },
});
