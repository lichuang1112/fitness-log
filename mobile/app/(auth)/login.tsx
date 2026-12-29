import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { z } from 'zod';

import { ApiError } from '../../src/api/client';
import { Banner, Button, TextField } from '../../src/components/ui';
import { useSession } from '../../src/store/session';
import { radius, size, space } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeProvider';

/**
 * MO-02 — one screen, two modes, Editorial styling (tokens v1.1).
 *
 * Validation runs twice on purpose: zod gives instant inline messages, and the server
 * is the final authority (409 EMAIL_TAKEN, 401 INVALID_CREDENTIALS). Server field
 * errors are mapped back onto the same inputs so nobody has to guess which box is wrong.
 */

const baseSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters'),
  displayName: z.string().trim().max(40, 'Use 40 characters or fewer').optional(),
});

type FormValues = z.infer<typeof baseSchema>;
type Mode = 'login' | 'register';

export default function LoginScreen() {
  const { colors, type, fonts } = useTheme();
  const { signIn, signUp, expiredNotice, clearExpiredNotice, status } = useSession();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>('login');
  const [formError, setFormError] = useState<string | null>(null);
  const [reveal, setReveal] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(
      baseSchema.superRefine((values, ctx) => {
        if (mode === 'register' && (!values.displayName || values.displayName.trim().length === 0)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['displayName'],
            message: 'Tell us what to call you',
          });
        }
      }),
    ),
    defaultValues: { email: '', password: '', displayName: '' },
    mode: 'onBlur',
  });

  // Signed in → the auth screen is unreachable.
  useEffect(() => {
    if (status === 'signedIn') router.replace('/(tabs)');
  }, [status, router]);

  const switchMode = useCallback(
    (next: Mode) => {
      if (next === mode) return;
      setMode(next);
      setFormError(null);
      clearErrors();
      reset({ email: '', password: '', displayName: '' });
    },
    [mode, clearErrors, reset],
  );

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    clearExpiredNotice();
    try {
      if (mode === 'register') {
        await signUp({
          email: values.email.trim(),
          password: values.password,
          displayName: (values.displayName ?? '').trim(),
        });
      } else {
        await signIn({ email: values.email.trim(), password: values.password });
      }
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      if (!apiError) {
        setFormError('Something went wrong. Please try again.');
        return;
      }
      if (apiError.code === 'EMAIL_TAKEN') {
        setError('email', { message: 'That email is already registered' });
        return;
      }
      for (const field of ['email', 'password', 'displayName'] as const) {
        if (apiError.hasField(field)) {
          setError(field, { message: apiError.fieldError(field)! });
          return;
        }
      }
      if (apiError.code === 'INVALID_CREDENTIALS') {
        setFormError('Email or password is incorrect.');
        return;
      }
      if (apiError.code === 'RATE_LIMITED') {
        setFormError('Too many attempts. Wait a minute and try again.');
        return;
      }
      setFormError(apiError.message);
    }
  });

  const isRegister = mode === 'register';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: size.screenPad }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <Text style={[type.displayXl, { color: colors.ink }]}>Fitness</Text>
          <Text
            style={[
              type.displayXl,
              { color: colors.accent, fontFamily: fonts.displayItalic },
            ]}
          >
            Log
          </Text>
        </View>

        <Text style={[type.body, { color: colors.muted, marginTop: space.md }]}>
          {isRegister ? 'Start logging. See it add up.' : 'Log the work. Watch it add up.'}
        </Text>

        <View style={[styles.rule, { backgroundColor: colors.ink }]} />

        <View style={[styles.segmented, { borderColor: colors.lineStrong }]}>
          {(['login', 'register'] as Mode[]).map((option) => {
            const active = option === mode;
            return (
              <Pressable
                key={option}
                testID={`auth-mode-${option}`}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => switchMode(option)}
                style={[
                  styles.segment,
                  active && { backgroundColor: colors.ink },
                ]}
              >
                <Text style={[type.small, { color: active ? colors.bg : colors.muted, fontWeight: '600' }]}>
                  {option === 'login' ? 'Log in' : 'Register'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {expiredNotice ? (
          <Banner testID="auth-expired" message="Your session expired. Please log in again." />
        ) : null}
        {formError ? <Banner testID="auth-error" message={formError} /> : null}

        {isRegister ? (
          <Controller
            control={control}
            name="displayName"
            render={({ field }) => (
              <TextField
                testID="auth-display-name"
                label="Display name"
                placeholder="Alex"
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="next"
                value={field.value ?? ''}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.displayName?.message}
              />
            )}
          />
        ) : null}

        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <TextField
              testID="auth-email"
              label="Email"
              placeholder="you@example.com"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              keyboardType="email-address"
              returnKeyType="next"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <TextField
              testID="auth-password"
              label="Password"
              placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
              autoCapitalize="none"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              secureTextEntry={!reveal}
              returnKeyType="done"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              onSubmitEditing={() => {
                void onSubmit();
              }}
              error={errors.password?.message}
              accessory={
                <Pressable
                  testID="auth-reveal"
                  onPress={() => setReveal((current) => !current)}
                  accessibilityRole="button"
                  accessibilityLabel={reveal ? 'Hide password' : 'Show password'}
                  hitSlop={12}
                  style={styles.revealTarget}
                >
                  <Text style={[type.small, { color: colors.muted, textDecorationLine: 'underline' }]}>
                    {reveal ? 'Hide' : 'Show'}
                  </Text>
                </Pressable>
              }
            />
          )}
        />

        <Button
          testID="auth-submit"
          label={isRegister ? 'Create account' : 'Log in'}
          onPress={onSubmit}
          loading={isSubmitting}
          disabled={isSubmitting}
          style={{ marginTop: space.xs }}
        />

        <View style={styles.dividerRow}>
          <View style={[styles.dividerLine, { backgroundColor: colors.line }]} />
          <Text style={[type.micro, { color: colors.faint, marginHorizontal: space.md }]}>
            {isRegister ? 'ALREADY TRAINING?' : 'NEW HERE?'}
          </Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.line }]} />
        </View>

        <Button
          testID="auth-switch"
          label={isRegister ? 'Log in instead' : 'Create an account'}
          variant="secondary"
          onPress={() => switchMode(isRegister ? 'login' : 'register')}
        />

        <Text style={[type.small, { color: colors.faint, textAlign: 'center', marginTop: space.xxl }]}>
          Sessions are kept in the device keychain and expire after seven days.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: space.huge },
  brand: { marginTop: space.giant },
  rule: { height: 1, marginTop: space.xl, marginBottom: space.xxl },
  segmented: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 3,
    marginBottom: space.xxl,
  },
  segment: {
    paddingHorizontal: space.xl,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: space.xxl,
    marginBottom: space.lg,
  },
  dividerLine: { flex: 1, height: StyleSheet.hairlineWidth },
  revealTarget: { minHeight: 44, minWidth: 56, alignItems: 'center', justifyContent: 'center' },
});
