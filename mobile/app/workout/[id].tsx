import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ApiError } from '../../src/api/client';
import { deleteWorkout, getWorkout, listWorkouts } from '../../src/api/workouts';
import { Button, Card, Screen } from '../../src/components/ui';
import { Skeleton } from '../../src/components/Skeleton';
import { useToast } from '../../src/components/Toast';
import { workoutKeys } from '../../src/features/workout/keys';
import { fromDateOnly } from '../../src/lib/dates';
import { formatNumber, sessionLine, sessionVolume } from '../../src/lib/format';
import { radius, space } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeProvider';

/**
 * MO-05 — Workout Detail.
 *
 * Shows every field of one session, the session volume, and a "NEW PR" badge when
 * the weight is above every earlier session of the same exercise (first record of an
 * exercise is never a PR, per docs/product-spec.md §4). Edit reuses the Add form
 * prefilled; Delete asks for confirmation and then returns to Home refreshed.
 */
export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const idNum = Number(id);
  const validId = Number.isFinite(idNum) && idNum > 0;

  const router = useRouter();
  const { colors, type } = useTheme();
  const toast = useToast();
  const queryClient = useQueryClient();

  const detail = useQuery({
    queryKey: workoutKeys.detail(idNum),
    queryFn: () => getWorkout(idNum),
    enabled: validId,
  });

  const exerciseName = detail.data?.exerciseName;

  // Same exercise, for the PR flag. Non-blocking: if it fails the badge is simply absent.
  const history = useQuery({
    queryKey: ['workouts', 'exercise', (exerciseName ?? '').toLowerCase()],
    queryFn: () => listWorkouts({ exercise: exerciseName, limit: 100 }),
    enabled: Boolean(exerciseName),
    staleTime: 30_000,
  });

  const isPersonalRecord = useMemo(() => {
    const current = detail.data;
    if (!current || !history.data) return false;
    const earlier = history.data.items.filter((item) => item.id < current.id);
    if (earlier.length === 0) return false;
    return current.weightKg > Math.max(...earlier.map((item) => item.weightKg));
  }, [detail.data, history.data]);

  const remove = useMutation({
    mutationFn: () => deleteWorkout(idNum),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: workoutKeys.detail(idNum) });
      void queryClient.invalidateQueries({ queryKey: ['workouts'] });
      toast.show('Session deleted');
      router.back();
    },
    onError: (error) => {
      const message = error instanceof ApiError ? error.message : 'Please try again.';
      Alert.alert('Could not delete the session', message);
    },
  });

  const confirmDelete = () => {
    const name = detail.data?.exerciseName ?? 'this session';
    Alert.alert('Delete this session?', `${name} will be removed for good.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => remove.mutate(),
      },
    ]);
  };

  if (!validId) {
    return (
      <Screen>
        <Text style={[type.displayM, { color: colors.ink }]}>Session not found</Text>
        <Button label="Go back" onPress={() => router.back()} style={{ marginTop: space.xl }} />
      </Screen>
    );
  }

  if (detail.isPending) {
    return (
      <Screen padded={false}>
        <View style={{ padding: space.xl }}>
          <Skeleton width={120} height={11} />
          <Skeleton width={220} height={34} style={{ marginTop: space.md }} />
          <Skeleton width={150} height={16} style={{ marginTop: space.sm }} />
          <Skeleton width="100%" height={110} style={{ marginTop: space.xxl }} />
          <Skeleton width="100%" height={160} style={{ marginTop: space.md }} />
        </View>
      </Screen>
    );
  }

  if (detail.isError || !detail.data) {
    const error = detail.error as ApiError | Error | null;
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <Screen>
        <Text style={[type.displayM, { color: colors.ink }]}>
          {notFound ? 'Session not found' : 'Could not load the session'}
        </Text>
        <Text style={[type.body, { color: colors.muted, marginTop: space.sm }]}>
          {notFound
            ? 'It may have been deleted on another device.'
            : error?.message ?? 'Check your connection and try again.'}
        </Text>
        {!notFound ? (
          <Button
            testID="detail-retry"
            label="Try again"
            onPress={() => void detail.refetch()}
            style={{ marginTop: space.xl }}
          />
        ) : null}
        <Button
          label="Go back"
          variant="secondary"
          onPress={() => router.back()}
          style={{ marginTop: space.md }}
        />
      </Screen>
    );
  }

  const workout = detail.data;
  const volume = sessionVolume(workout);
  const date = fromDateOnly(workout.performedAt);
  const dateLabel = date
    .toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    .toUpperCase();
  const loggedAt = new Date(workout.createdAt).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[type.micro, { color: colors.faint }]}>{dateLabel}</Text>

        <View style={styles.titleRow}>
          <Text style={[type.displayM, { color: colors.ink, flex: 1 }]}>{workout.exerciseName}</Text>
          {isPersonalRecord ? (
            <View testID="detail-pr" style={[styles.prBadge, { backgroundColor: colors.okBg }]}>
              <Text style={[type.micro, { color: colors.ok, letterSpacing: 0.8 }]}>NEW PR ↑</Text>
            </View>
          ) : null}
        </View>

        <Text style={[type.body, { color: colors.muted, marginTop: space.xs }]}>
          {sessionLine(workout)}
        </Text>

        <Card style={{ marginTop: space.xxl }}>
          <Text style={[type.micro, { color: colors.faint }]}>SESSION VOLUME</Text>
          <View style={styles.volumeRow}>
            <Text testID="detail-volume" style={[type.numeric, { color: colors.ink, fontSize: 46, lineHeight: 50 }]}>
              {formatNumber(volume)}
            </Text>
            <Text style={[type.title, { color: colors.muted, marginLeft: space.sm }]}>kg</Text>
          </View>
          <Text style={[type.micro, { color: colors.faint, marginTop: space.xs }]}>
            SETS × REPS × WEIGHT
          </Text>
        </Card>

        <Card style={{ marginTop: space.md }}>
          <DetailRow label="SETS" value={String(workout.sets)} />
          <DetailRow label="REPS" value={String(workout.reps)} />
          <DetailRow label="WEIGHT" value={`${workout.weightKg} kg`} />
          <DetailRow label="DATE" value={workout.performedAt} last />
        </Card>

        <Card style={{ marginTop: space.md }}>
          <Text style={[type.micro, { color: colors.faint }]}>NOTES</Text>
          <Text
            testID="detail-notes"
            style={[
              type.body,
              { color: workout.notes ? colors.ink : colors.faint, marginTop: space.sm },
            ]}
          >
            {workout.notes ?? 'No notes for this session.'}
          </Text>
        </Card>

        <Text style={[type.small, { color: colors.faint, marginTop: space.lg }]}>
          Logged {loggedAt}
        </Text>

        <View style={{ height: space.xxl }} />

        <Button
          testID="detail-edit"
          label="Edit session"
          onPress={() => router.push(`/workout/edit/${workout.id}`)}
        />
        <View style={{ height: space.md }} />
        <Pressable
          testID="detail-delete"
          accessibilityRole="button"
          accessibilityLabel="Delete session"
          disabled={remove.isPending}
          onPress={confirmDelete}
          style={styles.deleteRow}
        >
          <Ionicons name="trash-outline" size={16} color={colors.accent} />
          <Text style={[type.small, { color: colors.accent, marginLeft: space.xs, fontWeight: '600' }]}>
            {remove.isPending ? 'Deleting…' : 'Delete session'}
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

function DetailRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const { colors, type } = useTheme();
  return (
    <View
      style={[
        styles.detailRow,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
      ]}
    >
      <Text style={[type.micro, { color: colors.faint }]}>{label}</Text>
      <Text style={[type.title, { color: colors.ink }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.xl, paddingBottom: space.xxl },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: space.sm },
  prBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    marginLeft: space.sm,
  },
  volumeRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: space.sm },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space.md,
    minHeight: 44,
  },
  deleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space.md,
    minHeight: 44,
  },
});
