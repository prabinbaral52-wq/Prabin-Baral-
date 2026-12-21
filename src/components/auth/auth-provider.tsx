'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { getFirebaseClientAuth, isFirebaseClientConfigured } from '@/lib/firebase/client';

interface AuthIdentity {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthContextValue {
  configured: boolean;
  identity: AuthIdentity | null;
  administrator: boolean;
  member: boolean;
  sessionActive: boolean;
  busy: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  markSessionExpired: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readableAuthError(error: unknown) {
  const code =
    typeof error === 'object' && error && 'code' in error && typeof error.code === 'string'
      ? error.code
      : '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in was cancelled.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the sign-in window. Allow pop-ups and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'The sign-in service could not be reached. Check your connection and try again.';
  }
  return error instanceof Error ? error.message : 'Sign-in could not be completed.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseClientConfigured();
  const [identity, setIdentity] = useState<AuthIdentity | null>(null);
  const [administrator, setAdministrator] = useState(false);
  const [member, setMember] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) return;
    const auth = getFirebaseClientAuth();
    return onAuthStateChanged(auth, (user) => {
      setIdentity(
        user
          ? {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
            }
          : null,
      );
      if (!user) {
        setSessionActive(false);
        setAdministrator(false);
        setMember(false);
        return;
      }

      void fetch('/api/auth/session', { credentials: 'same-origin' })
        .then(async (response) => {
          if (!response.ok) {
            setSessionActive(false);
            return;
          }
          const result = (await response.json()) as {
            administrator: boolean;
            member: boolean;
          };
          setSessionActive(true);
          setAdministrator(result.administrator);
          setMember(result.member);
        })
        .catch(() => setSessionActive(false));
    });
  }, [configured]);

  const signInWithGoogle = useCallback(async () => {
    if (!configured) {
      setError('Google sign-in is not configured for this site yet.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const credential = await signInWithPopup(getFirebaseClientAuth(), new GoogleAuthProvider());
      const idToken = await credential.user.getIdToken(true);
      const response = await fetch('/api/auth/session', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(result?.error ?? 'The secure session could not be created.');
      }
      const result = (await response.json()) as {
        user: { uid: string; email: string; displayName: string; photoURL: string | null };
      };
      setIdentity(result.user);
      setSessionActive(true);
      setAdministrator(false);
      setMember(false);
      const session = await fetch('/api/auth/session', { credentials: 'same-origin' });
      if (session.ok) {
        const access = (await session.json()) as { administrator: boolean; member: boolean };
        setAdministrator(access.administrator);
        setMember(access.member);
      }
    } catch (signInError) {
      await signOut(getFirebaseClientAuth()).catch(() => undefined);
      setError(readableAuthError(signInError));
    } finally {
      setBusy(false);
    }
  }, [configured]);

  const signOutUser = useCallback(async () => {
    if (!configured) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/session', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (!response.ok) throw new Error('The server session could not be cleared.');
    } catch (signOutError) {
      setError('Your browser session is ending, but server sign-out could not be confirmed. Please retry when connected.');
      console.error('[auth] Server sign-out failed', signOutError);
    } finally {
      await signOut(getFirebaseClientAuth()).catch((signOutError) => {
        setError(readableAuthError(signOutError));
      });
      setIdentity(null);
      setSessionActive(false);
      setAdministrator(false);
      setMember(false);
      setBusy(false);
    }
  }, [configured]);

  const markSessionExpired = useCallback(() => {
    setSessionActive(false);
    setAdministrator(false);
    setMember(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      identity,
      administrator,
      member,
      sessionActive,
      busy,
      error,
      signInWithGoogle,
      signOut: signOutUser,
      markSessionExpired,
      clearError: () => setError(null),
    }),
    [administrator, busy, configured, error, identity, markSessionExpired, member, sessionActive, signInWithGoogle, signOutUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
