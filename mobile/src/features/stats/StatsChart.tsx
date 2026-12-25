import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { WeekBucket } from '../../api/workouts';
import { fromDateOnly } from '../../lib/dates';
import { formatNumber } from '../../lib/format';
import { space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * DQ-03 — eight weekly buckets drawn with plain Views (no chart dependency).
 * Tapping a bar reads that week out above the chart; the current week is selected
 * by default. Empty weeks render as a 2px baseline so the rhythm stays visible.
 */

function weekShortLabel(weekStart: string): string {
  const date = fromDateOnly(weekStart);
  return `${date.toLocaleString('en-US', { month: 'short' }).toUpperCase()} ${date.getDate()}`;
}

export function StatsChart({ buckets }: { buckets: WeekBucket[] }) {
  const { colors, type } = useTheme();
  const [selected, setSelected] = useState<number>(buckets.length - 1);

  if (buckets.length === 0) return null;

  const activeIndex = Math.min(Math.max(selected, 0), buckets.length - 1);
  const active = buckets[activeIndex];
  if (!active) return null;
  const max = Math.max(1, ...buckets.map((bucket) => bucket.volumeKg));

  return (
    <View>
      <View style={styles.readout}>
        <View>
          <Text style={[type.micro, { color: colors.faint }]}>
            WEEK OF {weekShortLabel(active.weekStart)}
          </Text>
          <Text style={[type.numeric, { color: colors.ink, marginTop: space.xs }]}>
            {formatNumber(active.volumeKg)}
            <Text style={[type.small, { color: colors.muted }]}> kg</Text>
          </Text>
        </View>
        <Text style={[type.small, { color: colors.muted }]}>
          {active.count} {active.count === 1 ? 'session' : 'sessions'}
        </Text>
      </View>

      <View style={styles.chart} accessibilityRole="adjustable">
        {buckets.map((bucket, index) => {
          const isSelected = index === activeIndex;
          const height = bucket.volumeKg > 0 ? Math.max(6, Math.round((bucket.volumeKg / max) * 88)) : 2;
          return (
            <Pressable
              key={bucket.weekStart}
              testID={`stats-bar-${index}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Week of ${weekShortLabel(bucket.weekStart)}: ${formatNumber(bucket.volumeKg)} kilograms, ${bucket.count} sessions`}
              onPress={() => setSelected(index)}
              style={styles.column}
            >
              <View style={styles.barWrap}>
                <View
                  style={{
                    height,
                    width: 22,
                    borderRadius: 3,
                    backgroundColor: bucket.volumeKg > 0 ? colors.accent : colors.lineStrong,
                    opacity: isSelected ? 1 : bucket.volumeKg > 0 ? 0.42 : 0.7,
                  }}
                />
              </View>
              <Text
                style={[
                  styles.weekLabel,
                  { color: isSelected ? colors.ink : colors.faint, fontWeight: isSelected ? '700' : '500' },
                ]}
                numberOfLines={1}
              >
                {weekShortLabel(bucket.weekStart)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  readout: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 112, marginTop: space.md },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingHorizontal: 2 },
  barWrap: { height: 88, width: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  weekLabel: { fontSize: 10, lineHeight: 13, letterSpacing: 0.3, marginTop: space.xs },
});
