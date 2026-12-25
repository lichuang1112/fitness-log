import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '../../components/Skeleton';
import { size, space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

/** The Stats screen before the first response arrives: same layout, quiet blocks. */
export function StatsSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={{ padding: size.screenPad }}>
      <Skeleton width={150} height={11} />
      <Skeleton width={220} height={40} style={{ marginTop: space.sm }} />
      <View style={[styles.ticker, { backgroundColor: colors.ink, opacity: 0.9 }]}>
        <Skeleton width={240} height={11} style={{ backgroundColor: colors.line, opacity: 0.3 }} />
      </View>

      {[0, 1].map((row) => (
        <View key={row} style={styles.tiles}>
          {[0, 1].map((col) => (
            <View
              key={col}
              style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.line }]}
            >
              <Skeleton width={70} height={10} />
              <Skeleton width={90} height={30} style={{ marginTop: space.sm }} />
            </View>
          ))}
        </View>
      ))}

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Skeleton width={110} height={10} />
        <Skeleton width={170} height={22} style={{ marginTop: space.sm }} />
        <Skeleton width="100%" height={96} style={{ marginTop: space.lg }} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Skeleton width={110} height={10} />
        {[0, 1, 2].map((key) => (
          <View key={key} style={{ marginTop: space.lg }}>
            <Skeleton width={140} height={14} />
            <Skeleton width="100%" height={6} style={{ marginTop: space.sm }} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ticker: {
    marginTop: space.lg,
    paddingVertical: 12,
    paddingHorizontal: space.xl,
    marginHorizontal: -space.xl,
  },
  tiles: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  tile: { flex: 1, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 18 },
  card: {
    marginTop: space.md,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
  },
});
