import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Chip, Screen } from '../../src/components/ui';
import { useSession } from '../../src/store/session';
import { radius, size, space } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeProvider';

/**
 * Home — MO-03 owns the numbers and the list.
 *
 * The shell follows the frozen Home design: a week eyebrow, the serif "This week"
 * headline, the ink ticker strip, the volume card, two stat tiles, the ink latest
 * session card and the sessions list. Everything is zeroed until BE-06 and MO-03
 * land, and the copy says so instead of pretending to have data.
 */
export default function HomeScreen() {
  const { colors, type, fonts } = useTheme();
  const { user } = useSession();
  const router = useRouter();

  const firstName = (user?.displayName ?? 'there').split(' ')[0];
  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 1);
  const weekNumber = Math.ceil(((today.getTime() - startOfYear.getTime()) / 86_400_000 + 1) / 7);

  return (
    <Screen padded={false}>
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={[type.micro, { color: colors.faint }]}>WEEK {weekNumber}</Text>
          <Chip label="0-day streak" />
        </View>

        <Text style={[type.displayL, { color: colors.ink, marginTop: space.sm }]}>
          This <Text style={{ fontFamily: fonts.displayItalic }}>week</Text>
        </Text>

        <View style={[styles.ticker, { backgroundColor: colors.ink }]}>
          <Text style={[type.micro, styles.tickerText, { color: colors.inkOnPaper }]}>
            0 KG LIFTED · 0 SESSIONS · 0 SETS
          </Text>
        </View>

        <Card style={{ marginTop: space.xl }}>
          <Text style={[type.micro, { color: colors.faint }]}>VOLUME</Text>
          <Text style={[type.numeric, { color: colors.ink, marginTop: space.xs }]}>0</Text>
          <Text style={[type.micro, { color: colors.faint, marginTop: space.xs }]}>
            KG LIFTED · THIS WEEK
          </Text>
          <Text style={[type.small, { color: colors.muted, marginTop: space.lg }]}>
            Hi {firstName} — the numbers arrive with MO-03 and GET /api/workouts/stats.
          </Text>
        </Card>

        <View style={styles.tiles}>
          <Card style={styles.tile}>
            <Text style={[type.numeric, { color: colors.ink }]}>0</Text>
            <Text style={[type.micro, { color: colors.faint, marginTop: space.sm }]}>SESSIONS</Text>
          </Card>
          <Card style={styles.tile}>
            <Text style={[type.numeric, { color: colors.ink }]}>0</Text>
            <Text style={[type.micro, { color: colors.faint, marginTop: space.sm }]}>
              WORKING SETS
            </Text>
          </Card>
        </View>

        <Card tone="ink" style={{ marginTop: space.md }}>
          <View style={styles.latestRow}>
            <Text style={[type.micro, { color: colors.inkOnPaper, opacity: 0.7 }]}>
              LATEST SESSION
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.inkOnPaper} />
          </View>
          <Text style={[type.title, { color: colors.inkOnPaper, marginTop: space.sm }]}>
            No sessions yet
          </Text>
          <Text style={[type.small, { color: colors.inkOnPaper, opacity: 0.75, marginTop: space.xs }]}>
            Tap + to log your first set.
          </Text>
        </Card>

        <View style={styles.sectionRow}>
          <Text style={[type.headline, { color: colors.ink }]}>Sessions</Text>
          <Text style={[type.small, { color: colors.muted, textDecorationLine: 'underline' }]}>
            See all
          </Text>
        </View>
      </View>

      <Pressable
        testID="home-fab"
        accessibilityRole="button"
        accessibilityLabel="Add workout"
        onPress={() => router.push('/add')}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.btnBg, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <Ionicons name="add" size={26} color={colors.btnInk} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, padding: size.screenPad },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ticker: {
    marginTop: space.lg,
    paddingVertical: space.sm,
    paddingHorizontal: size.screenPad,
    marginHorizontal: -size.screenPad,
  },
  tickerText: { letterSpacing: 1.6 },
  tiles: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  tile: { flex: 1 },
  latestRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: space.xxl,
  },
  fab: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: space.xxl,
    width: size.tabbar.fab,
    height: size.tabbar.fab,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
