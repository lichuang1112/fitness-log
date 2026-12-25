import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '../../components/Skeleton';
import { space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

/** The Home screen before the first response arrives: same layout, quiet blocks. */
export function HomeSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={{ padding: space.xl }}>
      <View style={styles.topRow}>
        <Skeleton width={120} height={11} />
        <Skeleton width={86} height={24} />
      </View>
      <Skeleton width={200} height={38} style={{ marginTop: space.sm }} />

      <View style={[styles.ticker, { backgroundColor: colors.ink, opacity: 0.9 }]}>
        <Skeleton width={260} height={11} style={{ backgroundColor: colors.line, opacity: 0.3 }} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Skeleton width={70} height={10} />
        <Skeleton width={150} height={32} style={{ marginTop: space.sm }} />
        <Skeleton width={120} height={10} style={{ marginTop: space.sm }} />
        <Skeleton width="100%" height={44} style={{ marginTop: space.lg }} />
      </View>

      <View style={styles.tiles}>
        {[0, 1].map((key) => (
          <View
            key={key}
            style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.line }]}
          >
            <Skeleton width={50} height={28} />
            <Skeleton width={80} height={10} style={{ marginTop: space.md }} />
          </View>
        ))}
      </View>

      <View style={{ marginTop: space.xxl }}>
        <Skeleton width={70} height={18} />
        {[0, 1, 2].map((key) => (
          <View key={key} style={styles.row}>
            <Skeleton width={32} height={28} />
            <View style={{ flex: 1, marginLeft: space.md }}>
              <Skeleton width={140} height={15} />
              <Skeleton width={100} height={12} style={{ marginTop: space.sm }} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ticker: { marginTop: space.lg, paddingVertical: 12, paddingHorizontal: space.xl, marginHorizontal: -space.xl },
  card: { marginTop: space.xl, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 18 },
  tiles: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  tile: { flex: 1, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 18 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: space.lg },
});
