import { useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { Alert, Text, View } from 'react-native';

import { Button, Card, Screen } from '../../src/components/ui';
import { useSession } from '../../src/store/session';
import { space } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeProvider';

/**
 * Profile — MO-08 owns the theme switch and lifetime totals.
 * Logout is here already because MO-02 has to end a session on demand.
 */
export default function ProfileScreen() {
  const { colors, type } = useTheme();
  const { user, signOut } = useSession();
  const queryClient = useQueryClient();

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

  return (
    <Screen>
      <Text style={[type.displayM, { color: colors.ink }]}>Profile</Text>

      <View style={{ height: space.xxl }} />

      <Card>
        <Text style={[type.title, { color: colors.ink }]}>{user?.displayName ?? '—'}</Text>
        <Text style={[type.small, { color: colors.muted, marginTop: space.xs }]}>
          {user?.email ?? '—'}
        </Text>
        {user ? (
          <Text style={[type.micro, { color: colors.faint, marginTop: space.md }]}>
            MEMBER SINCE {new Date(user.createdAt).toLocaleDateString()}
          </Text>
        ) : null}
      </Card>

      <View style={{ height: space.lg }} />

      <Card>
        <Text style={[type.micro, { color: colors.faint }]}>COMING WITH MO-08</Text>
        <Text style={[type.body, { color: colors.muted, marginTop: space.sm }]}>
          Appearance switch, lifetime totals and the version row belong to the Profile task. Logout
          is wired now because MO-02 has to end a session on demand.
        </Text>
      </Card>

      <View style={{ height: space.xxxl }} />

      <Button testID="profile-logout" label="Log out" variant="secondary" onPress={confirmSignOut} />
    </Screen>
  );
}
