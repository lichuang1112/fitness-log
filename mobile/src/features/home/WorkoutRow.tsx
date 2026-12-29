import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { PixelRatio, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Workout } from '../../api/workouts';
import { dayParts } from '../../lib/dates';
import { formatNumber, sessionLine, sessionVolume } from '../../lib/format';
import { space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * One session in the Home list: date column, exercise + "4 × 12 @ 60 kg",
 * session volume right-aligned, chevron. The whole row is the touch target.
 *
 * MO-09: the row is memoised and exported with its height so the FlatList can
 * implement getItemLayout (no measuring on scroll). The height follows the system
 * font scale up to 1.3 so larger labels never clip.
 */
export const ROW_HEIGHT = 68;

export function workoutRowHeight(scale: number = PixelRatio.getFontScale()): number {
  const clamped = Math.min(Math.max(scale, 1), 1.3);
  return Math.round(ROW_HEIGHT * clamped);
}

type Props = {
  workout: Workout;
  /** Stable callback: receives the id so the parent can useCallback once. */
  onPress: (id: number) => void;
};

function WorkoutRowBase({ workout, onPress }: Props) {
  const { colors, type } = useTheme();
  const day = dayParts(workout.performedAt);
  const volume = sessionVolume(workout);

  return (
    <Pressable
      testID={`workout-row-${workout.id}`}
      onPress={() => onPress(workout.id)}
      accessibilityRole="button"
      accessibilityLabel={`${workout.exerciseName}, ${sessionLine(workout)}, ${formatNumber(volume)} kilograms, ${workout.performedAt}`}
      accessibilityHint="Opens the workout details"
      style={({ pressed }) => [
        styles.row,
        { height: workoutRowHeight(), borderBottomColor: colors.line, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <View style={styles.dateCol}>
        <Text style={[type.micro, { color: colors.faint }]} maxFontSizeMultiplier={1.3}>
          {day.weekday}
        </Text>
        <Text style={[type.headline, { color: colors.ink, fontWeight: '600' }]} maxFontSizeMultiplier={1.3}>
          {day.day}
        </Text>
      </View>

      <View style={styles.body}>
        <Text
          style={[type.body, { color: colors.ink, fontWeight: '600' }]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
        >
          {workout.exerciseName}
        </Text>
        <Text
          style={[type.small, { color: colors.muted, marginTop: 2 }]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
        >
          {sessionLine(workout)}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[type.small, { color: colors.ink, fontWeight: '700' }]} maxFontSizeMultiplier={1.3}>
          {formatNumber(volume)}
        </Text>
        <Ionicons name="chevron-forward" size={14} color={colors.faint} style={{ marginLeft: 4 }} />
      </View>
    </Pressable>
  );
}

/** React.memo: an unchanged workout (same object from the cache) does not re-render. */
export const WorkoutRow = React.memo(WorkoutRowBase);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space.sm,
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  dateCol: { width: 46 },
  body: { flex: 1, paddingRight: space.sm },
  right: { flexDirection: 'row', alignItems: 'center' },
});
