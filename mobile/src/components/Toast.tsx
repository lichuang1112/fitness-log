import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

import { radius, space } from '../theme/tokens';
import { useTheme } from '../theme/ThemeProvider';

/**
 * A single global toast, Editorial style (tokens v1.1 §components.toast):
 * ink background, paper text, radius 10, slides up 12 px, stays 2.4 s.
 * Screens call useToast().show('Session saved') after a mutation.
 */

type ToastContextValue = { show: (message: string) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

const VISIBLE_MS = 2400;
const ANIMATE_MS = 240;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { colors, type } = useTheme();
  const [message, setMessage] = useState<string | null>(null);
  const progress = useRef(new Animated.Value(0)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(
    (next: string) => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      setMessage(next);
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: ANIMATE_MS,
        useNativeDriver: true,
      }).start();

      hideTimer.current = setTimeout(() => {
        Animated.timing(progress, {
          toValue: 0,
          duration: ANIMATE_MS,
          useNativeDriver: true,
        }).start(() => setMessage(null));
      }, VISIBLE_MS);
    },
    [progress],
  );

  useEffect(
    () => () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    },
    [],
  );

  const value = useMemo(() => ({ show }), [show]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? (
        <Animated.View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={[
            styles.toast,
            {
              backgroundColor: colors.ink,
              opacity: progress,
              transform: [{ translateY }],
            },
          ]}
        >
          <Text style={[type.small, { color: colors.inkOnPaper, fontWeight: '600' }]}>{message}</Text>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: space.xl,
    right: space.xl,
    bottom: 108,
    borderRadius: radius.sm,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    alignItems: 'center',
  },
});
