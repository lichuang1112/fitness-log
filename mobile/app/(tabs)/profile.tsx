import { useQuery, useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getWorkoutStats } from '../../src/api/workouts';
import { Button, Card, Screen } from '../../src/components/ui';
import { Skeleton } from '../../src/components/Skeleton';
import { homeKeys } from '../../src/features/home/useHomeData';
import { formatNumber } from '../../src/lib/format';
import { useSession } from '../../src/store/session';
import { radius, space } from '../../src/theme/tokens';
import { useTheme, type ThemeMode } from '../../src/theme/ThemeProvider';

/**
 * Profile — MO-08.
 *
 * Account, lifetime totals (GET /api/workouts/stats), the appearance switch
 * (system / light / dark, persisted by the ThemeProvider) and logout behind a
 * confirmation. The version comes from app.json through expo-constants.
 */

const APPEARANCE: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function ProfileScreen() {
  const { colors, type, mode, scheme, setMode } = useTheme();
  const { user, signOut } = useSession();
  const queryClient = useQueryClient();

  // Same query key as Home, so the totals are already warm when Home was visited.
  const stats = useQuery({ queryKey: homeKeys.stats, queryFn: getWorkoutStats });

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const confirmSignOut = () => {
    Alert.alert('Log out?', 'Your sessions stay on the server; you can log back in any time.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          queryClient.clear();
          void signOut();
        },
      },
    ]);
  };

  const memberSince = user
    ? new Date(user.createdAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[type.displayM, { color: colors.ink }]}>Profile</Text>

        <View style={{ height: space.xxl }} />

        <Card>
          <Text style={[type.micro, { color: colors.faint }]}>ACCOUNT</Text>
          <Text style={[type.title, { color: colors.ink, marginTop: space.sm }]}>
            {user?.displayName ?? '—'}
          </Text>
          <Text style={[type.small, { color: colors.muted, marginTop: space.xs }]}>
            {user?.email ?? '—'}
          </Text>
          <Text style={[type.micro, { color: colors.faint, marginTop: space.md }]}>
            MEMBER SINCE {memberSince.toUpperCase()}
          </Text>
        </Card>

        <Text style={[styles.sectionLabel, type.micro, { color: colors.faint }]}>LIFETIME TOTALS</Text>

        {stats.isPending && !stats.data ? (
          <View style={styles.tiles}>
            <View style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <Skeleton width={54} height={30} />
              <Skeleton width={70} height={10} style={{ marginTop: space.md }} />
            </View>
            <View style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <Skeleton width={84} height={30} />
              <Skeleton width={70} height={10} style={{ marginTop: space.md }} />
            </View>
          </View>
        ) : stats.isError && !stats.data ? (
          <Card>
            <Text style={[type.body, { color: colors.muted }]}>Could not load your totals.</Text>
            <Pressable
              testID="profile-stats-retry"
              accessibilityRole="button"
              onPress={() => void stats.refetch()}
              style={{ marginTop: space.md, paddingVertical: space.xs, alignSelf: 'flex-start' }}
            >
              <Text style={[type.small, { color: colors.ink, textDecorationLine: 'underline' }]}>
                Try again
              </Text>
            </Pressable>
          </Card>
        ) : (
          <View style={styles.tiles}>
            <View style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <Text testID="profile-total-workouts" style={[type.numeric, { color: colors.ink }]}>
                {formatNumber(stats.data?.totalWorkouts ?? 0)}
              </Text>
              <Text style={[type.micro, { color: colors.faint, marginTop: space.sm }]}>WORKOUTS</Text>
            </View>
            <View style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <Text testID="profile-total-volume" style={[type.numeric, { color: colors.ink }]}>
                {formatNumber(stats.data?.totalVolumeKg ?? 0)}
              </Text>
              <Text style={[type.micro, { color: colors.faint, marginTop: space.sm }]}>KG LIFTED</Text>
            </View>
          </View>
        )}

        <Text style={[styles.sectionLabel, type.micro, { color: colors.faint }]}>APPEARANCE</Text>

        <View style={[styles.segmented, { borderColor: colors.lineStrong }]}>
          {APPEARANCE.map((option) => {
            const active = mode === option.value;
            return (
              <Pressable
                key={option.value}
                testID={`theme-option-${option.value}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${option.label} appearance`}
                onPress={() => setMode(option.value)}
                style={[styles.segment, active && { backgroundColor: colors.ink }]}
              >
                <Text
                  style={[
                    type.small,
                    { color: active ? colors.bg : colors.muted, fontWeight: '600' },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[type.small, { color: colors.faint, marginTop: space.sm }]}>
          {mode === 'system'
            ? `Following the device setting — currently ${scheme}.`
            : `Always ${mode}, on every screen.`}
        </Text>

        <View style={[styles.versionRow, { borderTopColor: colors.line }]}>
          <Text style={[type.micro, { color: colors.faint }]}>APP VERSION</Text>
          <Text testID="profile-version" style={[type.small, { color: colors.muted }]}>
            {version}
          </Text>
        </View>

        <View style={{ height: space.xxxl }} />

        <Button
          testID="profile-logout"
          label="Log out"
          variant="secondary"
          onPress={confirmSignOut}
        />
        <View style={{ height: space.xxl }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.xl, paddingBottom: space.xxl },
  sectionLabel: { marginTop: space.xxl, marginBottom: space.sm },
  tiles: { flexDirection: 'row', gap: space.md },
  tile: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 3,
    alignSelf: 'flex-start',
  },
  segment: {
    paddingHorizontal: space.xl,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  versionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: space.xxl,
    paddingTop: space.md,
  },
});
