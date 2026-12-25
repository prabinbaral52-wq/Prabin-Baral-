'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AuthFormCard } from '@/components/auth/auth-control';
import { useAuth } from '@/components/auth/auth-provider';

interface ApplicationSummary {
  referenceId: string;
  fullName: string;
  phone: string;
  academicLevel: string;
  school: string;
  status: 'Submitted' | 'Under Review' | 'Approved' | 'Declined';
  submittedAt: string | null;
  reviewedAt: string | null;
}

function statusBadgeClasses(status: ApplicationSummary['status']) {
  switch (status) {
    case 'Approved':
      return 'border-emerald-700/30 bg-emerald-50 text-emerald-900';
    case 'Declined':
      return 'border-red-700/30 bg-red-50 text-red-900';
    default:
      return 'border-champagne-gold/60 bg-ivory text-deep-navy';
  }
}

export function ApplicationStatus() {
  const { authReady, user, refreshSession } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [application, setApplication] = useState<ApplicationSummary | null>(null);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) {
          setLoading(true);
          setError(null);
        }
        return fetch('/api/membership/applications', { method: 'GET', cache: 'no-store' });
      })
      .then(async (response) => {
        if (!active) return;
        const data = (await response.json().catch(() => ({}))) as {
          application?: ApplicationSummary | null;
          error?: string;
        };
        if (!response.ok) {
          setError(data.error || 'Could not load your application status.');
          return;
        }
        setApplication(data.application ?? null);
        if (data.application?.status === 'Approved') {
          void refreshSession();
        }
      })
      .catch(() => {
        if (active) setError('Network error while checking status.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user, refreshSession]);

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
          <h2 className="font-serif text-2xl text-deep-navy">Sign in to view your status</h2>
          <p className="text-sm leading-relaxed text-charcoal/85">
            Sign in with the <strong>Phone Number</strong> and <strong>4–6 digit PIN</strong> you used when applying to view your live review status.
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
        <p className="text-sm text-charcoal/75">Loading application record…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="card border-l-4 border-l-red-700 space-y-3">
        <h2 className="font-serif text-xl text-deep-navy">Could not load status</h2>
        <p className="text-sm text-red-800">{error}</p>
      </section>
    );
  }

  if (!application) {
    return (
      <section className="card space-y-4">
        <h2 className="font-serif text-2xl text-deep-navy">No application found</h2>
        <p className="text-sm leading-relaxed text-charcoal/85">
          No FRSIC membership application is linked to <strong>{user.phone}</strong> yet.
        </p>
        <Link className="btn-primary" href="/membership/apply">
          Start membership application
        </Link>
      </section>
    );
  }

  return (
    <section className="card border-l-4 border-l-champagne-gold space-y-5" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
            Reference ID
          </p>
          <h2 className="font-serif text-2xl text-deep-navy">{application.referenceId}</h2>
        </div>
        <span
          className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${statusBadgeClasses(application.status)}`}
        >
          {application.status}
        </span>
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wider text-charcoal/65">Applicant</dt>
          <dd className="font-medium text-deep-navy">{application.fullName}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-charcoal/65">Phone / WhatsApp</dt>
          <dd className="font-medium text-deep-navy">{application.phone}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-charcoal/65">Academic level</dt>
          <dd>{application.academicLevel}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-charcoal/65">School / college</dt>
          <dd>{application.school}</dd>
        </div>
      </dl>

      {application.status === 'Approved' ? (
        <div className="rounded-md border border-emerald-700/25 bg-emerald-50 p-4 text-sm text-emerald-950">
          <p className="font-medium">Your application has been approved.</p>
          <p className="mt-1">You now have access to the FRSIC Member Area.</p>
          <div className="mt-3">
            <Link className="btn-primary" href="/member">
              Open Member Area
            </Link>
          </div>
        </div>
      ) : application.status === 'Declined' ? (
        <p className="text-sm leading-relaxed text-charcoal/85">
          This application was not approved during the current review cycle. If you have questions, please use the{' '}
          <Link className="font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4" href="/contact">
            contact page
          </Link>
          .
        </p>
      ) : (
        <p className="text-sm leading-relaxed text-charcoal/85">
          Your application is currently awaiting review by Prabin Baral. Updates appear here automatically and notifications may also be sent via WhatsApp.
        </p>
      )}
    </section>
  );
}
