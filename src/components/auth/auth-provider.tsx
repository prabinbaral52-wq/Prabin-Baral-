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
import { AuthFormCard } from './auth-form-card';

export interface AuthUser {
  userId: string;
  fullName: string;
  phone: string;
  phoneDigits: string;
}

export interface ApprovedMember {
  userId: string;
  fullName: string;
  phone: string;
  status: 'Approved';
  applicationReferenceId: string;
  approvedAt: string | null;
}

export type AuthModalTab = 'login' | 'register';

interface AuthContextValue {
  authReady: boolean;
  user: AuthUser | null;
  member: ApprovedMember | null;
  busy: boolean;
  error: string | null;
  modalOpen: boolean;
  modalTab: AuthModalTab;
  openAuthModal: (tab?: AuthModalTab) => void;
  closeAuthModal: () => void;
  setModalTab: (tab: AuthModalTab) => void;
  clearError: () => void;
  refreshSession: () => Promise<void>;
  register: (input: {
    fullName: string;
    phone: string;
    pin: string;
    website?: string;
  }) => Promise<boolean>;
  login: (input: { phone: string; pin: string }) => Promise<boolean>;
  requestPinReset: (input: { phone: string; website?: string }) => Promise<{
    ok: boolean;
    deliveryMethod?: 'sms' | 'whatsapp-admin';
    message?: string;
  }>;
  resetPin: (input: { phone: string; code: string; newPin: string }) => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [member, setMember] = useState<ApprovedMember | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<AuthModalTab>('login');

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/session', {
        method: 'GET',
        cache: 'no-store',
      });
      if (!response.ok) {
        setUser(null);
        setMember(null);
        return;
      }
      const data = (await response.json()) as {
        authenticated?: boolean;
        user?: AuthUser | null;
        member?: ApprovedMember | null;
      };
      if (data.authenticated && data.user) {
        setUser(data.user);
        setMember(data.member ?? null);
      } else {
        setUser(null);
        setMember(null);
      }
    } catch {
      setUser(null);
      setMember(null);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { method: 'GET', cache: 'no-store' })
      .then(async (response) => {
        if (!active) return;
        if (!response.ok) {
          setUser(null);
          setMember(null);
          return;
        }
        const data = (await response.json()) as {
          authenticated?: boolean;
          user?: AuthUser | null;
          member?: ApprovedMember | null;
        };
        if (!active) return;
        if (data.authenticated && data.user) {
          setUser(data.user);
          setMember(data.member ?? null);
        } else {
          setUser(null);
          setMember(null);
        }
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setMember(null);
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const openAuthModal = useCallback((tab: AuthModalTab = 'login') => {
    setError(null);
    setModalTab(tab);
    setModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setError(null);
    setModalOpen(false);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeAuthModal();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, closeAuthModal]);

  const clearError = useCallback(() => setError(null), []);

  const register = useCallback(
    async (input: { fullName: string; phone: string; pin: string; website?: string }) => {
      setBusy(true);
      setError(null);
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
          user?: AuthUser;
          member?: ApprovedMember | null;
        };
        if (!response.ok || !data.user) {
          setError(data.error || 'Could not create your account. Please try again.');
          return false;
        }
        setUser(data.user);
        setMember(data.member ?? null);
        setModalOpen(false);
        return true;
      } catch {
        setError('Network error while creating your account.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  const login = useCallback(async (input: { phone: string; pin: string }) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        user?: AuthUser;
        member?: ApprovedMember | null;
      };
      if (!response.ok || !data.user) {
        setError(data.error || 'Could not sign in. Please check your phone number and PIN.');
        return false;
      }
      setUser(data.user);
      setMember(data.member ?? null);
      setModalOpen(false);
      return true;
    } catch {
      setError('Network error while signing in.');
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const requestPinReset = useCallback(async (input: { phone: string; website?: string }) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/forgot-pin', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        deliveryMethod?: 'sms' | 'whatsapp-admin';
        message?: string;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setError(data.error || 'Could not send reset code. Please check your phone number.');
        return { ok: false };
      }
      return {
        ok: true,
        deliveryMethod: data.deliveryMethod,
        message: data.message,
      };
    } catch {
      setError('Network error while requesting reset code.');
      return { ok: false };
    } finally {
      setBusy(false);
    }
  }, []);

  const resetPin = useCallback(
    async (input: { phone: string; code: string; newPin: string }) => {
      setBusy(true);
      setError(null);
      try {
        const response = await fetch('/api/auth/reset-pin', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
          user?: AuthUser;
          member?: ApprovedMember | null;
        };
        if (!response.ok || !data.user) {
          setError(data.error || 'Invalid or expired reset code.');
          return false;
        }
        setUser(data.user);
        setMember(data.member ?? null);
        setModalOpen(false);
        return true;
      } catch {
        setError('Network error while resetting your PIN.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  const signOut = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      await fetch('/api/auth/session', { method: 'DELETE' });
    } finally {
      setUser(null);
      setMember(null);
      setBusy(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      authReady,
      user,
      member,
      busy,
      error,
      modalOpen,
      modalTab,
      openAuthModal,
      closeAuthModal,
      setModalTab,
      clearError,
      refreshSession,
      register,
      login,
      requestPinReset,
      resetPin,
      signOut,
    }),
    [
      authReady,
      user,
      member,
      busy,
      error,
      modalOpen,
      modalTab,
      openAuthModal,
      closeAuthModal,
      clearError,
      refreshSession,
      register,
      login,
      requestPinReset,
      resetPin,
      signOut,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-navy/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeAuthModal();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-champagne-gold/50 bg-warm-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
                  FRSIC Account
                </p>
                <h2 id="auth-modal-title" className="font-serif text-2xl text-deep-navy">
                  Phone &amp; Name Access
                </h2>
              </div>
              <button
                type="button"
                onClick={closeAuthModal}
                aria-label="Close sign in modal"
                className="rounded px-2 py-1 text-sm font-medium text-charcoal/70 hover:bg-ivory hover:text-deep-navy"
              >
                ✕
              </button>
            </div>
            <AuthFormCard key={modalTab} initialTab={modalTab} onSuccess={closeAuthModal} />
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
