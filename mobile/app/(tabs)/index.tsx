import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  PixelRatio,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, Card, Screen } from '../../src/components/ui';
import { HomeSkeleton } from '../../src/features/home/HomeSkeleton';
import { MomentumCard } from '../../src/features/home/MomentumCard';
import { VolumeBars } from '../../src/features/home/VolumeBars';
import { WorkoutRow, workoutRowHeight } from '../../src/features/home/WorkoutRow';
import { useHomeData } from '../../src/features/home/useHomeData';
import { formatNumber, sessionLine, sessionVolume } from '../../src/lib/format';
import { weekLabel } from '../../src/lib/dates';
import { radius, size, space } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeProvider';

/**
 * Home — MO-03.
 *
 * One FlatList owns the whole screen so the recent sessions scroll under the sticky
 * summary: the header is the weekly summary (stats from GET /api/workouts/stats), the
 * rows are GET /api/workouts at 20 per page with infinite scroll, and pulling down
 * refetches both. Loading shows a skeleton, failure shows a retry, and an empty log
 * offers the CTA that opens the Add form.
 */
export default function HomeScreen() {
  const { colors, type, fonts } = useTheme();
  const router = useRouter();
  const { insights, stats, week: weekQuery, recent, workouts, workingSets } = useHomeData();
  const [refreshing, setRefreshing] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);

  // MO-09: stable callbacks so React.memo(WorkoutRow) actually skips unchanged rows,
  // and a getItemLayout whose offsets include the measured ListHeaderComponent height.
  const openWorkout = useCallback((id: number) => router.push(`/workout/${id}`), [router]);
  const renderItem = useCallback(
    ({ item }: { item: (typeof workouts)[number] }) => (
      <WorkoutRow workout={item} onPress={openWorkout} />
    ),
    [openWorkout],
  );

  const rowHeight = workoutRowHeight(PixelRatio.getFontScale());
  const getItemLayout = useCallback(
    (_data: ArrayLike<(typeof workouts)[number]> | null | undefined, index: number) => ({
      length: rowHeight,
      offset: headerHeight + rowHeight * index,
      index,
    }),
    [rowHeight, headerHeight],
  );

  const onHeaderLayout = useCallback((event: { nativeEvent: { layout: { height: number } } }) => {
    const next = Math.round(event.nativeEvent.layout.height);
    setHeaderHeight((current) => (current === next ? current : next));
  }, []);

  const reloadAll = useCallback(() => {
    void insights.refetch();
    void stats.refetch();
    void weekQuery.refetch();
    void recent.refetch();
  }, [insights, stats, weekQuery, recent]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        insights.refetch(),
        stats.refetch(),
        weekQuery.refetch(),
        recent.refetch(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [stats, weekQuery, recent]);

  const onEndReached = useCallback(() => {
    if (recent.hasNextPage && !recent.isFetchingNextPage) {
      void recent.fetchNextPage();
    }
  }, [recent]);

  const initialLoading = (stats.isPending && !stats.data) || (recent.isPending && !recent.data);
  const failed =
    (stats.isError && !stats.data) ||
    (weekQuery.isError && !weekQuery.data) ||
    (recent.isError && !recent.data && workouts.length === 0);

  if (initialLoading) {
    return (
      <Screen padded={false}>
        <HomeSkeleton />
      </Screen>
    );
  }

  if (failed || !stats.data) {
    const error = (stats.error ?? weekQuery.error ?? recent.error) as Error | null;
    return (
      <Screen padded={false}>
        <View style={styles.errorWrap}>
          <Text style={[type.micro, { color: colors.faint }]}>COULD NOT LOAD</Text>
          <Text style={[type.displayM, { color: colors.ink, marginTop: space.sm }]}>
            Your week is out of reach
          </Text>
          <Text style={[type.body, { color: colors.muted, marginTop: space.sm }]}>
            {error?.message ?? 'Check your connection and try again.'}
          </Text>
          <Button label="Try again" onPress={reloadAll} style={{ marginTop: space.xl }} />
        </View>
      </Screen>
    );
  }

  const week = stats.data;
  const latest = workouts[0];
  const streakLabel = `${week.currentStreakWeeks}-week streak`;
  const ticker = `${formatNumber(week.thisWeek.volumeKg)} KG LIFTED · ${week.thisWeek.count} ${
    week.thisWeek.count === 1 ? 'SESSION' : 'SESSIONS'
  } · ${formatNumber(workingSets)} ${workingSets === 1 ? 'SET' : 'SETS'}`;

  return (
    <Screen padded={false}>
      <FlatList
        testID="home-list"
        data={workouts}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        removeClippedSubviews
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
        onEndReached={onEndReached}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={
          <View onLayout={onHeaderLayout}>
            <View style={styles.topRow}>
              <Text style={[type.micro, { color: colors.faint }]}>{weekLabel()}</Text>
              <View style={[styles.streakPill, { backgroundColor: colors.okBg }]}>
                <Text style={[type.micro, { color: colors.ok, letterSpacing: 0.6 }]}>
                  {streakLabel.toUpperCase()}
                </Text>
              </View>
            </View>

            <Text style={[type.displayL, { color: colors.ink, marginTop: space.sm }]}>
              This{' '}
              <Text style={{ fontFamily: fonts.displayItalic }}>week</Text>
            </Text>

            <View style={[styles.ticker, { backgroundColor: colors.ink }]}>
              <Text
                style={[type.micro, { color: colors.inkOnPaper, letterSpacing: 1.4 }]}
                numberOfLines={1}
              >
                {ticker}
              </Text>
            </View>

            <Card style={{ marginTop: space.xl }}>
              <Text style={[type.micro, { color: colors.faint }]}>VOLUME</Text>
              <Text
                style={[type.numeric, { color: colors.ink, marginTop: space.xs, fontSize: 40, lineHeight: 44 }]}
              >
                {formatNumber(week.thisWeek.volumeKg)}
              </Text>
              <Text style={[type.micro, { color: colors.faint, marginTop: space.xs }]}>
                KG LIFTED · THIS WEEK
              </Text>
              <VolumeBars buckets={week.weeklyVolume} />
            </Card>

            <View style={styles.tiles}>
              <Card style={styles.tile}>
                <Text style={[type.numeric, { color: colors.ink }]}>
                  {formatNumber(week.thisWeek.count)}
                </Text>
                <Text style={[type.micro, { color: colors.faint, marginTop: space.sm }]}>
                  SESSIONS
                </Text>
              </Card>
              <Card style={styles.tile}>
                <Text style={[type.numeric, { color: colors.ink }]}>{formatNumber(workingSets)}</Text>
                <Text style={[type.micro, { color: colors.faint, marginTop: space.sm }]}>
                  WORKING SETS
                </Text>
              </Card>
            </View>

            {insights.data ? <MomentumCard insights={insights.data} /> : null}

            {latest ? (
              <Pressable
                testID="latest-session"
                accessibilityRole="button"
                accessibilityLabel={`Latest session: ${latest.exerciseName}, ${sessionLine(latest)}`}
                onPress={() => router.push(`/workout/${latest.id}`)}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <Card tone="ink" style={{ marginTop: space.md }}>
                  <View style={styles.latestRow}>
                    <Text style={[type.micro, { color: colors.inkOnPaper, opacity: 0.7 }]}>
                      LATEST SESSION
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color={colors.inkOnPaper} />
                  </View>
                  <View style={[styles.latestRow, { marginTop: space.sm }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={[type.title, { color: colors.inkOnPaper }]} numberOfLines={1}>
                        {latest.exerciseName}
                      </Text>
                      <Text style={[type.small, { color: colors.inkOnPaper, opacity: 0.75, marginTop: 2 }]}>
                        {sessionLine(latest)}
                      </Text>
                    </View>
                    <Text style={[type.numeric, { color: colors.inkOnPaper }]}>
                      {formatNumber(sessionVolume(latest))}
                    </Text>
                  </View>
                </Card>
              </Pressable>
            ) : null}

            <View style={styles.sectionRow}>
              <Text style={[type.headline, { color: colors.ink }]}>Sessions</Text>
              {workouts.length > 0 ? (
                <Text style={[type.small, { color: colors.muted }]}>
                  {formatNumber(recent.data?.pages[0]?.total ?? workouts.length)} total
                </Text>
              ) : null}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View
            style={[styles.emptyCard, { borderColor: colors.line, backgroundColor: colors.surface }]}
          >
            <Text style={[type.displayM, { color: colors.ink }]}>No sessions yet</Text>
            <Text style={[type.body, { color: colors.muted, marginTop: space.sm }]}>
              Log your first session and watch this week start to add up.
            </Text>
            <Button
              testID="home-empty-cta"
              label="Log your first session"
              onPress={() => router.push('/workout/new')}
              style={{ marginTop: space.xl }}
            />
          </View>
        }
        ListFooterComponent={
          recent.isFetchingNextPage ? (
            <ActivityIndicator
              color={colors.accent}
              style={{ marginVertical: space.xl }}
              testID="home-loading-more"
            />
          ) : undefined
        }
      />

      <Pressable
        testID="home-fab"
        accessibilityRole="button"
        accessibilityLabel="Add workout"
        onPress={() => router.push('/workout/new')}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.btnBg, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <Ionicons name="add" size={28} color={colors.btnInk} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: size.screenPad, paddingBottom: 130 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  streakPill: {
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
  },
  ticker: {
    marginTop: space.lg,
    paddingVertical: space.sm,
    paddingHorizontal: size.screenPad,
    marginHorizontal: -size.screenPad,
  },
  tiles: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  tile: { flex: 1 },
  latestRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: space.xxl,
    marginBottom: space.xs,
  },
  emptyCard: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    marginTop: space.sm,
  },
  errorWrap: { flex: 1, padding: size.screenPad, justifyContent: 'center' },
  fab: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 26,
    width: 56,
    height: 56,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
