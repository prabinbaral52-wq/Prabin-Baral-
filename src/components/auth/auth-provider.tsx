'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  if (code === 'auth/unauthorized-domain') {
    return 'This site domain is not authorized for Google sign-in yet. Add it under Firebase Authentication → Authorized domains.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Google sign-in is not enabled in Firebase Authentication yet. Enable the Google provider in the Firebase Console.';
  }
  if (code === 'auth/configuration-not-found' || code === 'auth/invalid-api-key' || code === 'auth/app-not-authorized') {
    return 'Firebase client configuration is missing or invalid for this deployment.';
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
  const signingInRef = useRef(false);

  useEffect(() => {
    if (!configured) return;
    let active = true;
    const auth = getFirebaseClientAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!active) return;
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
      if (signingInRef.current) return;

      void fetch('/api/auth/session', { credentials: 'same-origin' })
        .then(async (response) => {
          if (!active) return;
          if (!response.ok) {
            setSessionActive(false);
            setAdministrator(false);
            setMember(false);
            if (response.status >= 500) {
              const payload = (await response.json().catch(() => null)) as { error?: string } | null;
              setError(payload?.error ?? 'Server sign-in verification is temporarily unavailable.');
            }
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
        .catch(() => {
          if (!active) return;
          setSessionActive(false);
          setAdministrator(false);
          setMember(false);
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [configured]);

  const signInWithGoogle = useCallback(async () => {
    if (!configured) {
      setError('Google sign-in is not configured for this site yet.');
      return;
    }

    signingInRef.current = true;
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
        const result = (await response.json().catch(() => null)) as { error?: string; code?: string } | null;
        if (response.status === 403 && result?.code === 'ORIGIN_NOT_ALLOWED') {
          throw new Error('Sign-in request origin could not be verified. Refresh the page or open the app in a new tab and try again.');
        }
        throw new Error(
          result?.error ??
            `The secure session could not be created (HTTP ${response.status}). Check Firebase Admin server configuration and runtime logs.`,
        );
      }
      const result = (await response.json()) as {
        user: { uid: string; email: string; displayName: string; photoURL: string | null };
      };
      setIdentity(result.user);
      setAdministrator(false);
      setMember(false);
      const session = await fetch('/api/auth/session', { credentials: 'same-origin' });
      if (session.ok) {
        const access = (await session.json()) as { administrator: boolean; member: boolean };
        setSessionActive(true);
        setAdministrator(access.administrator);
        setMember(access.member);
      } else if (session.status === 401) {
        setSessionActive(false);
        setError('Google sign-in succeeded, but your browser blocked the session cookie in this embedded preview. Open the app in a new tab or allow cookies and try again.');
      } else {
        const accessError = (await session.json().catch(() => null)) as { error?: string } | null;
        setSessionActive(false);
        setError(accessError?.error ?? `Sign-in succeeded, but session verification could not complete (HTTP ${session.status}).`);
      }
    } catch (signInError) {
      await signOut(getFirebaseClientAuth()).catch(() => undefined);
      setSessionActive(false);
      setAdministrator(false);
      setMember(false);
      setError(readableAuthError(signInError));
    } finally {
      signingInRef.current = false;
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
