import React from 'react';
import { Text, View } from 'react-native';

import { Card, Screen } from '../../src/components/ui';
import { space } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeProvider';

/**
 * Stats — DQ-03 owns this screen (number tiles, 8-week chart, top exercises).
 * The route exists so tab navigation is complete; the layout below is the shell the
 * design system will fill.
 */
export default function StatsScreen() {
  const { colors, type } = useTheme();

  return (
    <Screen>
      <Text style={[type.displayM, { color: colors.ink }]}>Stats</Text>
      <Text style={[type.body, { color: colors.muted, marginTop: space.sm, marginBottom: space.xxl }]}>
        Totals, the eight-week volume chart and your top five exercises land here.
      </Text>
      <Card>
        <Text style={[type.micro, { color: colors.faint }]}>WAITING ON BE-06</Text>
        <Text style={[type.body, { color: colors.ink, marginTop: space.sm }]}>
          GET /api/workouts/stats supplies every number on this screen; DQ-03 draws it once the
          endpoint exists.
        </Text>
      </Card>
      <View style={{ height: space.xl }} />
    </Screen>
  );
}
