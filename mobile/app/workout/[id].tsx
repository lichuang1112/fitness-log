import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';

import { Card, Screen } from '../../src/components/ui';
import { space } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeProvider';

/**
 * Workout Detail — MO-05 owns this screen.
 * The route, the id parameter and the stack transition are MO-01's contract.
 */
export default function WorkoutDetailScreen() {
  const { colors, type } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <Screen>
      <Text style={[type.displayM, { color: colors.ink }]}>Workout #{id}</Text>
      <Text style={[{ height: space.xl }]} />
      <Card>
        <Text style={[type.micro, { color: colors.faint }]}>ARRIVES WITH MO-05</Text>
        <Text style={[type.body, { color: colors.ink, marginTop: space.sm }]}>
          Every field, the session volume, the PR flag and the last three records of the same
          exercise are rendered here once GET /api/workouts/:id is wired.
        </Text>
      </Card>
    </Screen>
  );
}
