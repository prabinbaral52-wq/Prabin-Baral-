'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { readableFirestoreError } from '@/lib/firebase/errors';
import {
  getAdminApplicationsClient,
  reviewApplicationClient,
  type AdminApplicationRecord,
  type AdminApplicationsDashboard,
} from '@/lib/firebase/firestore-client';

const reviewOptions = {
  Submitted: ['Under Review', 'Approved', 'Declined'],
  'Under Review': ['Approved', 'Declined'],
  Approved: [],
  Declined: [],
} as const;

export function AdminDashboard() {
  const { authReady, firebaseUser, administrator } = useAuth();
  const [data, setData] = useState<AdminApplicationsDashboard | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeReference, setActiveReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !firebaseUser || !administrator) return;
    let active = true;
    const timeout = window.setTimeout(() => {
      setLoading(true);
      void getAdminApplicationsClient(query)
        .then((result) => {
          if (!active) return;
          setData(result);
          setError(null);
        })
        .catch((loadError: unknown) => {
          if (!active) return;
          setError(readableFirestoreError(loadError, 'Could not load applications.'));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 150);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [administrator, authReady, firebaseUser, query]);

  async function review(application: AdminApplicationRecord, status: string) {
    if (!firebaseUser) return;
    setActiveReference(application.referenceId);
    setError(null);
    setNotice(null);
    try {
      await reviewApplicationClient(application, status, firebaseUser);
      setNotice(`${application.referenceId} updated to ${status}.`);
      const updated = await getAdminApplicationsClient(query);
      setData(updated);
    } catch (reviewError) {
      setError(readableFirestoreError(reviewError, 'The review action was not saved.'));
    } finally {
      setActiveReference(null);
    }
  }

  if (!data && !error) {
    return (
      <p className="text-sm text-charcoal/70" role="status">
        Loading applications…
      </p>
    );
  }

  if (!data && error) {
    return (
      <p className="text-sm text-red-800" role="alert">
        {error}
      </p>
    );
  }

  const dashboard = data!;
  const cards = [
    ['Total applications', dashboard.counts.total],
    ['Submitted', dashboard.counts.submitted],
    ['Under review', dashboard.counts.underReview],
    ['Approved members', dashboard.counts.approved],
    ['Declined', dashboard.counts.declined],
  ] as const;

  return (
    <div className="space-y-8">
      <section aria-label="Application statistics" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(([label, count]) => (
          <article className="card p-4" key={label}>
            <p className="text-xs font-medium text-charcoal/70">{label}</p>
            <p className="mt-2 font-serif text-3xl text-deep-navy">{count}</p>
          </article>
        ))}
      </section>

      <section aria-labelledby="applications-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="applications-heading" className="font-serif text-2xl text-deep-navy">
              Membership applications
            </h2>
            <p className="mt-1 text-sm text-charcoal/70">
              Searches application name, school/college, reference ID, and verified email.
            </p>
          </div>
          <label className="w-full sm:max-w-sm">
            <span className="sr-only">Search applications</span>
            <input
              className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search applications"
              maxLength={80}
            />
          </label>
        </div>

        {error && (
          <p className="text-sm text-red-800" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="text-sm text-green-800" role="status">
            {notice}
          </p>
        )}
        {loading && (
          <p className="text-sm text-charcoal/70" role="status">
            Loading applications…
          </p>
        )}
        {!loading && dashboard.applications.length === 0 && (
          <p className="card text-sm text-charcoal/80">No applications match this search.</p>
        )}

        <div className="space-y-4">
          {dashboard.applications.map((application) => (
            <article key={application.referenceId} className="card">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-champagne-gold">
                    {application.referenceId} · {application.status}
                  </p>
                  <h3 className="mt-1 font-serif text-xl text-deep-navy">{application.fullName}</h3>
                  <p className="text-sm text-charcoal/80">
                    {application.email} · {application.academicLevel} · {application.school}
                  </p>
                </div>
                <p className="text-xs text-charcoal/70">
                  Submitted{' '}
                  {application.submittedAt
                    ? new Date(application.submittedAt).toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
                    : 'Processing'}
                </p>
              </div>

              <details className="mt-4 border-t border-champagne-gold/25 pt-4">
                <summary className="cursor-pointer font-medium text-deep-navy">
                  Application details
                </summary>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold">Research interests</dt>
                    <dd className="whitespace-pre-wrap">{application.researchInterests}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Relevant skills</dt>
                    <dd className="whitespace-pre-wrap">{application.skills || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Motivation</dt>
                    <dd className="whitespace-pre-wrap">{application.motivation}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Availability</dt>
                    <dd className="whitespace-pre-wrap">{application.availability}</dd>
                  </div>
                </dl>
              </details>

              {reviewOptions[application.status]?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {reviewOptions[application.status].map((status) => (
                    <button
                      className="rounded border border-champagne-gold px-3 py-2 text-sm font-medium text-deep-navy hover:bg-ivory disabled:opacity-60"
                      key={status}
                      type="button"
                      disabled={activeReference !== null}
                      onClick={() => void review(application, status)}
                    >
                      {activeReference === application.referenceId ? 'Saving…' : status}
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
