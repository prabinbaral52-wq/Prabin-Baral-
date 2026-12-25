'use client';

import Link from 'next/link';
import { useAuth } from './auth-provider';

export function AuthControl({ showConfigHint = false }: { showConfigHint?: boolean }) {
  const {
    configured,
    authReady,
    identity,
    administrator,
    member,
    sessionActive,
    busy,
    error,
    signInWithGoogle,
    signOut,
    clearError,
  } = useAuth();

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      {!authReady ? (
        <span className="text-xs text-charcoal/60">Checking account…</span>
      ) : identity && sessionActive ? (
        <>
          <span className="max-w-40 truncate text-charcoal/80" title={identity.email ?? undefined}>
            {identity.displayName || identity.email}
          </span>
          {administrator && (
            <Link
              className="font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4"
              href="/admin"
            >
              Admin
            </Link>
          )}
          {member && (
            <Link
              className="font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4"
              href="/member"
            >
              Member area
            </Link>
          )}
          <button
            type="button"
            className="rounded border border-champagne-gold px-3 py-1.5 font-medium text-deep-navy hover:bg-ivory disabled:opacity-60"
            onClick={() => void signOut()}
            disabled={busy}
          >
            {busy ? 'Signing out…' : 'Sign out'}
          </button>
        </>
      ) : (
        <button
          type="button"
          className="rounded border border-champagne-gold px-3 py-1.5 font-medium text-deep-navy hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-60"
          onClick={() => void signInWithGoogle()}
          disabled={!configured || busy}
          title={!configured ? 'Sign-in configuration is required.' : undefined}
        >
          {!configured ? 'Sign-in unavailable' : busy ? 'Signing in…' : 'Continue with Google'}
        </button>
      )}
      {!configured && showConfigHint && (
        <span className="w-full text-xs text-charcoal/65">
          Google sign-in is temporarily unavailable for this deployment.
        </span>
      )}
      {error && (
        <span className="flex w-full items-center gap-2 text-xs text-red-800" role="alert">
          {error}
          <button type="button" onClick={clearError} className="underline">
            Dismiss
          </button>
        </span>
      )}
    </div>
  );
}
