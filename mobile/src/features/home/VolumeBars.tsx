import React from 'react';
import { StyleSheet, View } from 'react-native';

import type { WeekBucket } from '../../api/workouts';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * The eight-week volume sparkline on the Home summary card: plain Views, no chart
 * library. Empty weeks render as a 2px baseline so the rhythm of the training is
 * visible at a glance and the bars never look "missing".
 */
export function VolumeBars({ buckets }: { buckets: WeekBucket[] }) {
  const { colors } = useTheme();
  const max = Math.max(1, ...buckets.map((bucket) => bucket.volumeKg));

  return (
    <View style={styles.row} accessibilityRole="image" accessibilityLabel="Volume over the last eight weeks">
      {buckets.map((bucket, index) => {
        const height = bucket.volumeKg > 0 ? Math.max(6, Math.round((bucket.volumeKg / max) * 44)) : 2;
        const isCurrent = index === buckets.length - 1;
        return (
          <View key={bucket.weekStart} style={styles.column}>
            <View
              style={{
                height,
                width: '100%',
                borderRadius: 3,
                backgroundColor: bucket.volumeKg > 0 ? colors.accent : colors.lineStrong,
                opacity: isCurrent ? 1 : 0.82,
              }}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', height: 48, marginTop: 16 },
  column: { flex: 1, paddingRight: 6, justifyContent: 'flex-end' },
});
