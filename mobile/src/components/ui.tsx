import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { radius, size, space } from '../theme/tokens';
import { useTheme } from '../theme/ThemeProvider';

/**
 * Editorial primitives (tokens v1.1).
 *
 * DQ-02 owns the component library; these are the minimum MO-02 needs, written to the
 * v1.1 component specs: pill buttons, underline fields with a visible micro label,
 * paper cards with a 1px hairline and no shadow. When the library lands, replace the
 * imports — do not keep a second button.
 */

export function Screen({
  children,
  style,
  padded = true,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]} edges={['top']}>
      <View style={[styles.screenInner, padded && { padding: size.screenPad }, style]}>{children}</View>
    </SafeAreaView>
  );
}

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  testID,
  style,
}: ButtonProps) {
  const { colors, type } = useTheme();
  const inactive = disabled || loading;

  const background =
    variant === 'primary' ? colors.btnBg : 'transparent';
  const textColor =
    variant === 'primary' ? colors.btnInk : variant === 'secondary' ? colors.ink : colors.muted;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={inactive ? undefined : onPress}
      style={({ pressed }) => [
        styles.button,
        variant !== 'ghost' && { minHeight: size.button.height },
        variant === 'secondary' && { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.lineStrong },
        {
          backgroundColor: background,
          opacity: inactive ? 0.4 : pressed ? 0.88 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text
          style={[
            type.body,
            { color: textColor, fontWeight: variant === 'ghost' ? '600' : '600' },
            variant === 'ghost' && type.small,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  helper?: string;
  testID?: string;
  /** Right-hand accessory inside the row, e.g. the password reveal. */
  accessory?: React.ReactNode;
};

export function TextField({
  label,
  error,
  helper,
  accessory,
  style,
  testID,
  ...inputProps
}: TextFieldProps) {
  const { colors, type } = useTheme();
  const [focused, setFocused] = React.useState(false);

  return (
    <View style={{ marginBottom: space.xxl }}>
      <Text style={[type.micro, { color: colors.faint, marginBottom: size.field.labelGap }]}>
        {label.toUpperCase()}
      </Text>
      <View
        style={[
          styles.fieldRow,
          {
            borderBottomColor: error ? colors.accent : focused ? colors.ink : colors.line,
            borderBottomWidth: focused || error ? 1.5 : StyleSheet.hairlineWidth,
          },
        ]}
      >
        <TextInput
          testID={testID}
          accessibilityLabel={label}
          placeholderTextColor={colors.faint}
          onFocus={(event) => {
            setFocused(true);
            inputProps.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            inputProps.onBlur?.(event);
          }}
          style={[styles.input, type.body, { color: colors.ink }, style]}
          {...inputProps}
        />
        {accessory ? <View style={styles.accessory}>{accessory}</View> : null}
      </View>
      {error ? (
        <Text style={[type.small, { color: colors.accent, marginTop: space.sm }]}>{error}</Text>
      ) : helper ? (
        <Text style={[type.small, { color: colors.muted, marginTop: space.sm }]}>{helper}</Text>
      ) : null}
    </View>
  );
}

/** Error banner: vermilion tint behind ink text — the tokens allow one accent surface per screen. */
export function Banner({ message, testID }: { message: string; testID?: string }) {
  const { colors, type } = useTheme();
  return (
    <View
      testID={testID}
      style={[
        styles.banner,
        { backgroundColor: colors.accentSoft, borderColor: colors.accent },
      ]}
    >
      <Text style={[type.small, { color: colors.ink }]}>{message}</Text>
    </View>
  );
}

export function Card({
  children,
  style,
  tone = 'paper',
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'paper' | 'ink';
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: tone === 'ink' ? colors.ink : colors.surface,
          borderColor: tone === 'ink' ? colors.ink : colors.line,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Streak/meta pill: 30 px high, accent tint, micro type. */
export function Chip({ label, testID }: { label: string; testID?: string }) {
  const { colors, type } = useTheme();
  return (
    <View
      testID={testID}
      style={[styles.chip, { backgroundColor: colors.accentSoft }]}
    >
      <Text style={[type.micro, { color: colors.ink }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  screenInner: { flex: 1 },
  button: {
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: size.field.height,
  },
  input: { flex: 1, paddingVertical: space.md },
  accessory: { paddingLeft: space.sm },
  banner: {
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    marginBottom: space.xl,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
  },
  chip: {
    height: 30,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
});
