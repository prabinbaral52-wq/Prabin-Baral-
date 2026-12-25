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
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider, isFirebaseClientConfigured } from '@/lib/firebase/client';
import {
  checkIsAdminClient,
  getMembershipClient,
  upsertUserProfileClient,
  type MemberRecord,
} from '@/lib/firebase/firestore-client';

interface AuthIdentity {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

interface AuthContextValue {
  configured: boolean;
  authReady: boolean;
  firebaseUser: User | null;
  identity: AuthIdentity | null;
  administrator: boolean;
  member: boolean;
  membershipRecord: MemberRecord | null;
  sessionActive: boolean;
  busy: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  markSessionExpired: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toIdentity(user: User | null): AuthIdentity | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified,
  };
}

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
    return 'This site domain is not authorized for Google sign-in yet. Add it to Firebase Authentication authorized domains.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Google sign-in is not enabled yet in Firebase Authentication.';
  }
  if (
    code === 'auth/configuration-not-found' ||
    code === 'auth/invalid-api-key' ||
    code === 'auth/app-not-authorized'
  ) {
    return 'Sign-in configuration is unavailable for this deployment.';
  }
  if (code === 'auth/network-request-failed') {
    return 'The sign-in service could not be reached. Check your connection and try again.';
  }
  return error instanceof Error ? error.message : 'Sign-in could not be completed.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseClientConfigured();
  const [authReady, setAuthReady] = useState(!configured);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [administrator, setAdministrator] = useState(false);
  const [membershipRecord, setMembershipRecord] = useState<MemberRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signingInRef = useRef(false);

  const loadAccountAccess = useCallback(async (user: User, syncProfile: boolean) => {
    if (!user.emailVerified) {
      return { isAdmin: false, membership: null as MemberRecord | null };
    }
    if (syncProfile) {
      await upsertUserProfileClient(user).catch(() => undefined);
    }
    const [isAdmin, membership] = await Promise.all([
      checkIsAdminClient(user).catch(() => false),
      getMembershipClient(user.uid).catch(() => null),
    ]);
    return { isAdmin, membership };
  }, []);

  useEffect(() => {
    if (!configured) return;
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!active) return;
      setFirebaseUser(user);

      if (!user) {
        setAdministrator(false);
        setMembershipRecord(null);
        setAuthReady(true);
        return;
      }

      if (!user.emailVerified) {
        setAdministrator(false);
        setMembershipRecord(null);
        setAuthReady(true);
        return;
      }

      if (signingInRef.current) return;

      void loadAccountAccess(user, false).then(({ isAdmin, membership }) => {
        if (!active) return;
        setAdministrator(isAdmin);
        setMembershipRecord(membership);
        setAuthReady(true);
      });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [configured, loadAccountAccess]);

  const signInWithGoogle = useCallback(async () => {
    if (!configured) {
      setError('Google sign-in is not configured for this site yet.');
      return;
    }

    signingInRef.current = true;
    setBusy(true);
    setError(null);

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const user = credential.user;

      if (!user.emailVerified || !user.email) {
        await signOut(auth).catch(() => undefined);
        throw new Error('Please sign in with a verified Google account.');
      }

      setFirebaseUser(user);
      const { isAdmin, membership } = await loadAccountAccess(user, true);
      setAdministrator(isAdmin);
      setMembershipRecord(membership);
      setAuthReady(true);
    } catch (signInError) {
      await signOut(auth).catch(() => undefined);
      setFirebaseUser(null);
      setAdministrator(false);
      setMembershipRecord(null);
      setAuthReady(true);
      setError(readableAuthError(signInError));
    } finally {
      signingInRef.current = false;
      setBusy(false);
    }
  }, [configured, loadAccountAccess]);

  const signOutUser = useCallback(async () => {
    if (!configured) return;
    setBusy(true);
    setError(null);
    try {
      await signOut(auth);
      setFirebaseUser(null);
      setAdministrator(false);
      setMembershipRecord(null);
    } catch (signOutError) {
      setError(readableAuthError(signOutError));
    } finally {
      setBusy(false);
    }
  }, [configured]);

  const markSessionExpired = useCallback(() => {
    setAdministrator(false);
    setMembershipRecord(null);
  }, []);

  const identity = useMemo(() => toIdentity(firebaseUser), [firebaseUser]);
  const sessionActive = Boolean(firebaseUser && firebaseUser.emailVerified);
  const member = Boolean(membershipRecord && membershipRecord.status === 'Approved');

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      authReady,
      firebaseUser,
      identity,
      administrator,
      member,
      membershipRecord,
      sessionActive,
      busy,
      error,
      signInWithGoogle,
      signOut: signOutUser,
      markSessionExpired,
      clearError: () => setError(null),
    }),
    [
      administrator,
      authReady,
      busy,
      configured,
      error,
      firebaseUser,
      identity,
      markSessionExpired,
      member,
      membershipRecord,
      sessionActive,
      signInWithGoogle,
      signOutUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
