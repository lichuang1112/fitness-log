import * as SecureStore from 'expo-secure-store';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import * as authApi from '../api/auth';
import { ApiError, setAuthToken, setUnauthorizedHandler } from '../api/client';
import type { LoginInput, RegisterInput, User } from '../api/auth';

/**
 * Session store (MO-02).
 *
 * The JWT lives in SecureStore, never in AsyncStorage: AsyncStorage is plain text
 * on disk, and a token is a credential. The in-memory copy is what the axios
 * client attaches to requests, so screens never think about headers.
 *
 * On launch the stored token is replayed against GET /api/auth/me. If the server
 * rejects it — expired, revoked, database reset — the session is dropped and the
 * app returns to the auth screen instead of showing a broken tab bar.
 */

const TOKEN_KEY = 'fitnesslog.jwt';
const USER_KEY = 'fitnesslog.user';

export type SessionStatus = 'restoring' | 'signedOut' | 'signedIn';

type SessionContextValue = {
  status: SessionStatus;
  user: User | null;
  token: string | null;
  /** Set when a background 401 killed the session, so the login screen can explain it. */
  expiredNotice: boolean;
  signIn: (input: LoginInput) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
  clearExpiredNotice: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('restoring');
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [expiredNotice, setExpiredNotice] = useState(false);

  // Guards against a double sign-out when several requests 401 at once.
  const signingOut = useRef(false);

  const dropSession = useCallback(async (notice: boolean) => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setStatus('signedOut');
    setExpiredNotice(notice);
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } catch {
      // Storage unavailable: the in-memory state is already cleared, which is enough.
    }
  }, []);

  const persist = useCallback(async (nextToken: string, nextUser: User) => {
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setStatus('signedIn');
    setExpiredNotice(false);
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, nextToken, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
      // A cached copy lets the app open while the API is unreachable; the token is
      // still only accepted by the server, this is just the name the UI greets.
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(nextUser));
    } catch {
      // Worst case the session lasts until the app is closed; do not block the user.
    }
  }, []);

  // Auto-login on launch.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      let stored: string | null = null;
      let cachedUser: User | null = null;
      try {
        stored = await SecureStore.getItemAsync(TOKEN_KEY);
        const rawUser = await SecureStore.getItemAsync(USER_KEY);
        if (rawUser) cachedUser = JSON.parse(rawUser) as User;
      } catch {
        stored = null;
      }

      if (!stored) {
        if (!cancelled) setStatus('signedOut');
        return;
      }

      setAuthToken(stored);
      try {
        const currentUser = await authApi.me();
        if (cancelled) return;
        setToken(stored);
        setUser(currentUser);
        setStatus('signedIn');
      } catch (error) {
        if (cancelled) return;
        // Only an authoritative 401 ends the session. A network failure while the API
        // is down keeps the signed-in shell open with cached profile data, so Home can
        // show its "could not load" state with a retry instead of throwing the user out.
        if (error instanceof ApiError && error.status === 401) {
          await dropSession(false);
          return;
        }
        if (cachedUser) {
          setToken(stored);
          setUser(cachedUser);
          setStatus('signedIn');
        } else {
          await dropSession(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dropSession]);

  // A 401 from any request ends the session once and tells the user why.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (signingOut.current) return;
      signingOut.current = true;
      void dropSession(true).finally(() => {
        signingOut.current = false;
      });
    });
    return () => setUnauthorizedHandler(null);
  }, [dropSession]);

  const signIn = useCallback(
    async (input: LoginInput) => {
      const session = await authApi.login(input);
      await persist(session.token, session.user);
    },
    [persist],
  );

  const signUp = useCallback(
    async (input: RegisterInput) => {
      const session = await authApi.register(input);
      await persist(session.token, session.user);
    },
    [persist],
  );

  const signOut = useCallback(async () => {
    if (signingOut.current) return;
    signingOut.current = true;
    try {
      await dropSession(false);
    } finally {
      signingOut.current = false;
    }
  }, [dropSession]);

  const clearExpiredNotice = useCallback(() => setExpiredNotice(false), []);

  const value = useMemo<SessionContextValue>(
    () => ({
      status,
      user,
      token,
      expiredNotice,
      signIn,
      signUp,
      signOut,
      clearExpiredNotice,
    }),
    [status, user, token, expiredNotice, signIn, signUp, signOut, clearExpiredNotice],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
}

/** Convenience for screens that are only rendered when signed in. */
export function useCurrentUser(): User {
  const { user } = useSession();
  if (!user) throw new Error('useCurrentUser used outside a signed-in session');
  return user;
}

export { ApiError };
