'use client';

import Link from 'next/link';
import { AuthFormCard } from './auth-form-card';
import { useAuth } from './auth-provider';

export { AuthFormCard };

export function AuthControl() {
  const { authReady, user, member, busy, openAuthModal, signOut } = useAuth();

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      {!authReady ? (
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="rounded-md border border-champagne-gold/50 bg-ivory px-3 py-1.5 font-medium text-deep-navy transition hover:border-deep-navy"
        >
          Sign in / Join
        </button>
      ) : user ? (
        <>
          <span className="font-medium text-deep-navy" title={user.phone}>
            {user.fullName}
          </span>
          <Link className="nav-link" href="/membership/status">
            Status
          </Link>
          {member?.status === 'Approved' && (
            <Link className="nav-link" href="/member">
              Member area
            </Link>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void signOut()}
            className="rounded-md border border-charcoal/25 px-2.5 py-1 text-xs font-medium text-charcoal transition hover:border-deep-navy hover:text-deep-navy disabled:opacity-60"
          >
            Sign out
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="rounded-md border border-champagne-gold/60 bg-ivory px-3 py-1.5 font-medium text-deep-navy transition hover:border-deep-navy"
        >
          Sign in / Join
        </button>
      )}
    </div>
  );
}
