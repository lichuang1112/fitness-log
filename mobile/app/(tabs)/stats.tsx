import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Screen } from '../../src/components/ui';
import { StatsChart } from '../../src/features/stats/StatsChart';
import { StatsSkeleton } from '../../src/features/stats/StatsSkeleton';
import { TopExercises } from '../../src/features/stats/TopExercises';
import { useStatsData } from '../../src/features/stats/useStatsData';
import { weekLabel } from '../../src/lib/dates';
import { formatNumber } from '../../src/lib/format';
import { space } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeProvider';

/**
 * Stats — DQ-03.
 *
 * Four number tiles (all-time sessions and volume, this week's sessions and volume),
 * the eight-week volume chart with a tappable readout, and the top five exercises.
 * Loading shows a skeleton, failure a retry, and a fresh account gets the empty
 * state with a CTA into the Add form.
 */
export default function StatsScreen() {
  const { colors, type, fonts } = useTheme();
  const router = useRouter();
  const stats = useStatsData();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await stats.refetch();
    } finally {
      setRefreshing(false);
    }
  }, [stats]);

  if (stats.isPending && !stats.data) {
    return (
      <Screen padded={false}>
        <StatsSkeleton />
      </Screen>
    );
  }

  if (stats.isError && !stats.data) {
    return (
      <Screen padded={false}>
        <View style={styles.errorWrap}>
          <Text style={[type.micro, { color: colors.faint }]}>COULD NOT LOAD</Text>
          <Text style={[type.displayM, { color: colors.ink, marginTop: space.sm }]}>
            Your numbers are out of reach
          </Text>
          <Text style={[type.body, { color: colors.muted, marginTop: space.sm }]}>
            {stats.error?.message ?? 'Check your connection and try again.'}
          </Text>
          <Button label="Try again" onPress={() => void stats.refetch()} style={{ marginTop: space.xl }} />
        </View>
      </Screen>
    );
  }

  const data = stats.data;
  if (!data) return null;

  const empty = data.totalWorkouts === 0;

  return (
    <Screen padded={false}>
      <ScrollView
        testID="stats-scroll"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        <Text style={[type.micro, { color: colors.faint }]}>{weekLabel()}</Text>
        <Text style={[type.displayL, { color: colors.ink, marginTop: space.sm }]}>
          Your{' '}
          <Text style={{ fontFamily: fonts.displayItalic }}>numbers</Text>
        </Text>

        <View style={[styles.ticker, { backgroundColor: colors.ink }]}>
          <Text
            style={[type.micro, { color: colors.inkOnPaper, letterSpacing: 1.4 }]}
            numberOfLines={1}
          >
            {formatNumber(data.totalVolumeKg)} KG LIFTED ALL TIME · {formatNumber(data.totalWorkouts)}{' '}
            {data.totalWorkouts === 1 ? 'SESSION' : 'SESSIONS'}
          </Text>
        </View>

        {empty ? (
          <Card style={{ marginTop: space.xl, padding: 24, alignItems: 'flex-start' }}>
            <Text style={[type.micro, { color: colors.faint }]}>NOTHING TO ADD UP YET</Text>
            <Text style={[type.displayM, { color: colors.ink, marginTop: space.sm }]}>
              Log your first{' '}
              <Text style={{ fontFamily: fonts.displayItalic }}>session</Text>
            </Text>
            <Text style={[type.body, { color: colors.muted, marginTop: space.sm }]}>
              Your totals, eight-week chart and top lifts will start filling in once you save one workout.
            </Text>
            <Button
              label="Log a workout"
              onPress={() => router.push('/workout/new')}
              style={{ marginTop: space.xl, alignSelf: 'stretch' }}
            />
          </Card>
        ) : (
          <>
            <View style={styles.tiles}>
              <Card style={styles.tile}>
                <Text style={[type.micro, { color: colors.faint }]}>TOTAL SESSIONS</Text>
                <Text style={[type.numeric, { color: colors.ink, marginTop: space.sm }]}>
                  {formatNumber(data.totalWorkouts)}
                </Text>
              </Card>
              <Card style={styles.tile}>
                <Text style={[type.micro, { color: colors.faint }]}>TOTAL VOLUME · KG</Text>
                <Text style={[type.numeric, { color: colors.ink, marginTop: space.sm }]}>
                  {formatNumber(data.totalVolumeKg)}
                </Text>
              </Card>
            </View>

            <View style={styles.tiles}>
              <Card style={styles.tile}>
                <Text style={[type.micro, { color: colors.faint }]}>THIS WEEK · SESSIONS</Text>
                <Text style={[type.numeric, { color: colors.ink, marginTop: space.sm }]}>
                  {formatNumber(data.thisWeek.count)}
                </Text>
              </Card>
              <Card style={styles.tile}>
                <Text style={[type.micro, { color: colors.faint }]}>THIS WEEK · VOLUME</Text>
                <Text style={[type.numeric, { color: colors.ink, marginTop: space.sm }]}>
                  {formatNumber(data.thisWeek.volumeKg)}
                </Text>
              </Card>
            </View>

            <Card style={{ marginTop: space.md }}>
              <View style={styles.cardHead}>
                <Text style={[type.micro, { color: colors.faint }]}>EIGHT-WEEK VOLUME · KG</Text>
                <Text style={[type.small, { color: colors.muted }]}>
                  {data.currentStreakWeeks > 0
                    ? `${data.currentStreakWeeks}-week streak`
                    : 'tap a bar'}
                </Text>
              </View>
              <StatsChart buckets={data.weeklyVolume} />
            </Card>

            {data.topExercises.length > 0 ? (
              <Card style={{ marginTop: space.md }}>
                <View style={styles.cardHead}>
                  <Text style={[type.micro, { color: colors.faint }]}>TOP EXERCISES</Text>
                  <Text style={[type.small, { color: colors.muted }]}>by sessions</Text>
                </View>
                <View style={{ marginTop: space.lg }}>
                  <TopExercises items={data.topExercises} />
                </View>
              </Card>
            ) : null}
          </>
        )}

        <View style={{ height: space.huge }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingTop: 16 },
  ticker: {
    marginTop: space.lg,
    paddingVertical: 12,
    paddingHorizontal: space.xl,
    marginHorizontal: -space.xl,
  },
  tiles: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  tile: { flex: 1, padding: 18 },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  errorWrap: { padding: 20, paddingTop: 120 },
});
