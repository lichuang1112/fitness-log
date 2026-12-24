import { useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WorkoutForm } from '../../src/features/workout/WorkoutForm';
import { useTheme } from '../../src/theme/ThemeProvider';

/** MO-04 — the Add Workout screen. The form itself lives in src/features/workout. */
export default function NewWorkoutScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <WorkoutForm onCancel={() => router.back()} onSaved={() => router.back()} />
    </SafeAreaView>
  );
}
