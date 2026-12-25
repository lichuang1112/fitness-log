import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getWorkout } from '../../../src/api/workouts';
import { Button } from '../../../src/components/ui';
import { workoutKeys } from '../../../src/features/workout/keys';
import { WorkoutForm } from '../../../src/features/workout/WorkoutForm';
import { space } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/ThemeProvider';

/**
 * MO-05 — edit an existing session by reusing the Add form prefilled with the
 * workout from GET /api/workouts/:id. Saving PATCHes it and returns to Detail,
 * whose cache is updated with the response before navigating back.
 */
export default function EditWorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const idNum = Number(id);
  const validId = Number.isFinite(idNum) && idNum > 0;
  const router = useRouter();
  const { colors, type } = useTheme();

  const detail = useQuery({
    queryKey: workoutKeys.detail(idNum),
    queryFn: () => getWorkout(idNum),
    enabled: validId,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      {!validId || detail.isError ? (
        <View style={styles.center}>
          <Text style={[type.displayM, { color: colors.ink }]}>Could not load the session</Text>
          <Button
            label="Go back"
            variant="secondary"
            onPress={() => router.back()}
            style={{ marginTop: space.xl }}
          />
        </View>
      ) : detail.isPending || !detail.data ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <WorkoutForm
          mode="edit"
          initial={detail.data}
          onCancel={() => router.back()}
          onSaved={() => router.back()}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl },
});
