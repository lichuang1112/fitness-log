import { useRouter } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card } from '../src/components/ui';
import { size, space } from '../src/theme/tokens';
import { useTheme } from '../src/theme/ThemeProvider';

/**
 * Add Workout — MO-04 owns this screen (autocomplete, steppers, live volume).
 * The route and the modal presentation are MO-01's; the form itself is not.
 */
export default function AddWorkoutScreen() {
  const { colors, type } = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['bottom']}>
      <View style={{ padding: size.screenPad, flex: 1 }}>
        <Text style={[type.displayM, { color: colors.ink }]}>New session</Text>
        <Text style={[type.body, { color: colors.muted, marginTop: space.sm, marginBottom: space.xxl }]}>
          Exercise, sets, reps, weight, date and notes — with validation and the smart-prefill chip
          — arrive with MO-04.
        </Text>

        <Card>
          <Text style={[type.micro, { color: colors.faint }]}>WHY THIS SCREEN EXISTS NOW</Text>
          <Text style={[type.body, { color: colors.ink, marginTop: space.sm }]}>
            MO-01 must ship a stack screen below the tabs, so the route and its modal presentation
            are already wired. MO-04 keeps the route and replaces the body.
          </Text>
        </Card>

        <View style={{ flex: 1 }} />

        <Button label="Close" variant="secondary" onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
