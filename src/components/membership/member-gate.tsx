'use client';

import Link from 'next/link';
import { AuthControl } from '@/components/auth/auth-control';
import { useAuth } from '@/components/auth/auth-provider';

export function MemberGate() {
  const { authReady, identity, sessionActive, membershipRecord } = useAuth();

  if (!authReady) {
    return (
      <div className="site-container max-w-3xl py-12 sm:py-16">
        <p className="text-sm text-charcoal/70" role="status">
          Checking membership status…
        </p>
      </div>
    );
  }

  if (!identity || !sessionActive) {
    return (
      <div className="site-container max-w-3xl py-12 sm:py-16">
        <h1 className="mb-5 font-serif text-4xl text-deep-navy">Member area</h1>
        <p className="mb-5 text-sm">
          Sign in with the Google account associated with your approved membership.
        </p>
        <AuthControl showConfigHint />
      </div>
    );
  }

  if (!membershipRecord) {
    return (
      <div className="site-container max-w-3xl py-12 sm:py-16">
        <h1 className="mb-4 font-serif text-4xl text-deep-navy">Member area</h1>
        <p className="mb-5 text-sm">
          Member access is available only after an administrator approves your application.
        </p>
        <Link className="font-medium underline" href="/membership/status">
          View your application status
        </Link>
      </div>
    );
  }

  return (
    <div className="site-container max-w-3xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
        Private account area
      </p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">
        Welcome, {identity.displayName || 'FRSIC member'}
      </h1>
      <section className="card">
        <h2 className="mb-3 font-serif text-2xl text-deep-navy">Membership status</h2>
        <p className="text-sm">Approved · Reference {membershipRecord.applicationReferenceId}</p>
        <p className="mt-2 text-sm text-charcoal/70">
          This account area confirms your approved membership. No research participation or publication consent is implied.
        </p>
      </section>
    </div>
  );
}
