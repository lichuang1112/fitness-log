import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { TopExercise } from '../../api/workouts';
import { formatNumber } from '../../lib/format';
import { space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * DQ-03 — top five exercises as horizontal bars, ranked by session count
 * (the order the API returns). The longest bar is always the first row.
 */
export function TopExercises({ items }: { items: TopExercise[] }) {
  const { colors, type } = useTheme();

  if (items.length === 0) return null;

  const maxCount = Math.max(1, ...items.map((item) => item.count));

  return (
    <View>
      {items.map((item, index) => {
        const ratio = Math.max(0.06, item.count / maxCount);
        return (
          <View key={item.exerciseName} style={{ marginTop: index === 0 ? 0 : space.lg }}>
            <View style={styles.head}>
              <Text
                style={[type.body, { color: colors.ink, fontWeight: '600', flex: 1 }]}
                numberOfLines={1}
              >
                {item.exerciseName}
              </Text>
              <Text style={[type.small, { color: colors.ink, fontWeight: '700' }]}>
                {item.count}×
              </Text>
            </View>
            <View style={styles.barRow}>
              <View style={[styles.track, { backgroundColor: colors.line }]}>
                <View
                  style={[
                    styles.fill,
                    { backgroundColor: colors.accent, width: `${Math.round(ratio * 100)}%` },
                  ]}
                />
              </View>
              <Text style={[type.small, { color: colors.muted, marginLeft: space.sm }]}>
                {formatNumber(item.volumeKg)} kg
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  barRow: { flexDirection: 'row', alignItems: 'center', marginTop: space.sm },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
});
