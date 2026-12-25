'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AuthControl } from '@/components/auth/auth-control';
import { useAuth } from '@/components/auth/auth-provider';

interface ApplicationStatusRecord {
  referenceId: string;
  fullName: string;
  status: string;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export function ApplicationStatus() {
  const { identity, sessionActive, markSessionExpired } = useAuth();
  const [accountState, setAccountState] = useState<{
    uid: string;
    application: ApplicationStatusRecord | null;
    notFound: boolean;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!sessionActive || !identity) return;
    let active = true;
    const uid = identity.uid;
    void fetch('/api/membership/applications', { credentials: 'same-origin' })
      .then(async (response) => {
        if (!active) return;
        if (response.status === 404) {
          setAccountState({ uid, application: null, notFound: true, error: null });
          return;
        }
        if (response.status === 401) {
          markSessionExpired();
          throw new Error('Your sign-in expired. Sign in again to continue.');
        }
        const result = (await response.json()) as { application?: ApplicationStatusRecord; error?: string };
        if (!active) return;
        if (!response.ok || !result.application) throw new Error(result.error ?? 'Could not load your application.');
        setAccountState({ uid, application: result.application, notFound: false, error: null });
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setAccountState({
          uid,
          application: null,
          notFound: false,
          error: loadError instanceof Error ? loadError.message : 'Could not load your application.',
        });
      });

    return () => {
      active = false;
    };
  }, [identity, markSessionExpired, sessionActive]);

  if (!identity || !sessionActive) {
    return <section className="card"><p className="mb-4 text-sm">Sign in with the Google account used for your application.</p><AuthControl showConfigHint /></section>;
  }
  const currentAccount = accountState?.uid === identity.uid ? accountState : null;
  if (!currentAccount) return <p role="status">Loading your application…</p>;
  if (currentAccount.error) return <p className="text-sm text-red-800" role="alert">{currentAccount.error}</p>;
  if (currentAccount.notFound) {
    return <section className="card"><p className="mb-4 text-sm">No application is associated with this account.</p><Link className="font-medium text-deep-navy underline" href="/membership/apply">Start an application</Link></section>;
  }
  const application = currentAccount.application;
  if (!application) return null;

  return (
    <section className="card">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-champagne-gold">Your application</p>
      <h2 className="mb-4 font-serif text-2xl text-deep-navy">{application.fullName}</h2>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="font-semibold">Reference ID</dt><dd>{application.referenceId}</dd></div>
        <div><dt className="font-semibold">Status</dt><dd>{application.status}</dd></div>
        <div><dt className="font-semibold">Submitted</dt><dd>{application.submittedAt ? new Date(application.submittedAt).toLocaleString() : 'Processing'}</dd></div>
        {application.reviewedAt && <div><dt className="font-semibold">Last reviewed</dt><dd>{new Date(application.reviewedAt).toLocaleString()}</dd></div>}
      </dl>
      {application.status === 'Approved' && <p className="mt-5 text-sm">Your membership is approved. <Link className="font-medium underline" href="/member">Open member area</Link></p>}
    </section>
  );
}
