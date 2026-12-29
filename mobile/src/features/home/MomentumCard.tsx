import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { WorkoutInsights } from '../../api/workouts';
import { Card } from '../../components/ui';
import { formatNumber } from '../../lib/format';
import { space } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

function signedKg(value: number): string {
  if (value === 0) return 'same weight';
  return `${value > 0 ? '+' : ''}${formatNumber(value)} kg`;
}

/**
 * "Momentum" — the feature that makes the log feel like a story rather than a table.
 *
 * One card, three sentences: how the last 4 weeks compare with the 4 before, which lift is
 * the headline movement and how its weight has moved since the first session, and which
 * weekday the user trains most. All numbers come from GET /api/workouts/insights; the card
 * hides itself for a brand-new account with nothing to say.
 */
export function MomentumCard({ insights }: { insights: WorkoutInsights }) {
  const { colors, type } = useTheme();
  const { momentum, topExercise, favoriteWeekday } = insights;

  const hasStory =
    topExercise !== null || favoriteWeekday !== null || momentum.deltaPct !== null;
  if (!hasStory) return null;

  const pct = momentum.deltaPct;
  const headline =
    pct === null ? 'Fresh start' : `${pct > 0 ? '+' : ''}${Math.round(pct)}%`;
  const sub =
    pct === null
      ? 'Log a few more weeks and your trend will appear here.'
      : `vs your previous 4 weeks (${formatNumber(momentum.previousVolumeKg)} kg)`;

  return (
    <View testID="momentum-card">
    <Card style={styles.card}>
      <Text style={[type.micro, { color: colors.faint }]}>MOMENTUM</Text>
      <View style={styles.headlineRow}>
        <Text style={[type.displayM, { color: colors.ink, marginTop: space.xs }]}>
          {headline}
        </Text>
        <Text style={[type.small, { color: colors.muted, flex: 1, marginLeft: space.md, marginTop: space.sm }]}>
          {sub}
        </Text>
      </View>

      {topExercise ? (
        <View style={[styles.row, { borderTopColor: colors.line }]}>
          <Text style={[type.micro, { color: colors.faint }]}>TOP LIFT</Text>
          <Text style={[type.body, { color: colors.ink, marginTop: 2 }]} numberOfLines={1}>
            {topExercise.exerciseName}
          </Text>
          <Text style={[type.small, { color: colors.muted, marginTop: 2 }]}>
            {topExercise.sessions} {topExercise.sessions === 1 ? 'session' : 'sessions'} ·{' '}
            {topExercise.firstWeightKg} → {topExercise.latestWeightKg} kg ({signedKg(topExercise.deltaKg)})
          </Text>
        </View>
      ) : null}

      {favoriteWeekday ? (
        <View style={[styles.row, { borderTopColor: colors.line }]}>
          <Text style={[type.micro, { color: colors.faint }]}>YOUR RHYTHM</Text>
          <Text style={[type.body, { color: colors.ink, marginTop: 2 }]}>
            Most active day: {favoriteWeekday.label}
          </Text>
          <Text style={[type.small, { color: colors.muted, marginTop: 2 }]}>
            {favoriteWeekday.sessions} {favoriteWeekday.sessions === 1 ? 'session' : 'sessions'} so far
          </Text>
        </View>
      ) : null}
    </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: space.md },
  headlineRow: { flexDirection: 'row', alignItems: 'flex-start' },
  row: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: space.md, paddingTop: space.md },
});
