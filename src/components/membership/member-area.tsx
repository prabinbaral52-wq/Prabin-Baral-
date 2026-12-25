'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AuthFormCard } from '@/components/auth/auth-control';
import { useAuth, type ApprovedMember } from '@/components/auth/auth-provider';

export function MemberArea() {
  const { authReady, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [memberProfile, setMemberProfile] = useState<ApprovedMember | null>(null);
  const [deniedMessage, setDeniedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) {
          setLoading(true);
          setDeniedMessage(null);
        }
        return fetch('/api/membership/member', { method: 'GET', cache: 'no-store' });
      })
      .then(async (response) => {
        if (!active) return;
        const data = (await response.json().catch(() => ({}))) as {
          member?: ApprovedMember;
          error?: string;
        };
        if (!response.ok || !data.member) {
          setMemberProfile(null);
          setDeniedMessage(data.error || 'Approved membership is required to access this area.');
          return;
        }
        setMemberProfile(data.member);
      })
      .catch(() => {
        if (active) setDeniedMessage('Could not verify your membership right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  if (!authReady) {
    return (
      <section className="card">
        <p className="text-sm text-charcoal/75">Checking your account session…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="card border-l-4 border-l-champagne-gold space-y-3">
          <h2 className="font-serif text-2xl text-deep-navy">Member sign-in required</h2>
          <p className="text-sm leading-relaxed text-charcoal/85">
            Sign in with your approved <strong>Phone Number</strong> and <strong>PIN</strong> to open the FRSIC Member Area.
          </p>
        </section>
        <section className="card">
          <AuthFormCard initialTab="login" />
        </section>
      </div>
    );
  }

  if (loading) {
    return (
      <section className="card">
        <p className="text-sm text-charcoal/75">Verifying approved membership…</p>
      </section>
    );
  }

  if (!memberProfile) {
    return (
      <section className="card space-y-4">
        <h2 className="font-serif text-2xl text-deep-navy">Membership approval required</h2>
        <p className="text-sm leading-relaxed text-charcoal/85">
          {deniedMessage || 'Your account does not have an approved FRSIC membership yet.'}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link className="btn-primary" href="/membership/status">
            Check application status
          </Link>
          <Link className="btn-secondary" href="/membership/apply">
            Apply for membership
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="card border-l-4 border-l-champagne-gold space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
          Approved FRSIC Member
        </p>
        <h2 className="font-serif text-2xl text-deep-navy">Welcome, {memberProfile.fullName}</h2>
        <p className="text-sm leading-relaxed text-charcoal/85">
          Phone: <strong>{memberProfile.phone}</strong> · Application Ref:{' '}
          <strong>{memberProfile.applicationReferenceId}</strong>
        </p>
      </section>

      <section className="card space-y-3">
        <h3 className="font-serif text-xl text-deep-navy">Next steps &amp; resources</h3>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-charcoal/85">
          <li>Coordination updates and planning notes are shared directly via WhatsApp.</li>
          <li>
            Review the{' '}
            <Link className="font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4" href="/resources">
              reading and methods resources
            </Link>{' '}
            before group inquiry discussions.
          </li>
          <li>
            Participation in any future research or publication remains completely optional and requires separate consent (plus parent/guardian permission for minors).
          </li>
        </ul>
      </section>
    </div>
  );
}
