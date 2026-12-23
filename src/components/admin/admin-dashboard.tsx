'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';

interface Application {
  referenceId: string;
  applicantUid: string;
  fullName: string;
  academicLevel: string;
  school: string;
  email: string;
  researchInterests: string;
  skills: string;
  motivation: string;
  availability: string;
  status: string;
  submittedAt: string | null;
  reviewedAt: string | null;
}

interface DashboardData {
  counts: { total: number; submitted: number; underReview: number; approved: number; declined: number };
  applications: Application[];
}

const reviewOptions = {
  Submitted: ['Under Review', 'Approved', 'Declined'],
  'Under Review': ['Approved', 'Declined'],
  Approved: [],
  Declined: [],
} as const;

export function AdminDashboard({ initialData }: { initialData: DashboardData }) {
  const { markSessionExpired } = useAuth();
  const [data, setData] = useState(initialData);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeReference, setActiveReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/admin/applications?q=${encodeURIComponent(query)}`);
        const result = (await response.json()) as DashboardData & { error?: string };
        if (response.status === 401) markSessionExpired();
        if (!response.ok) throw new Error(result.error ?? 'Could not load applications.');
        setData(result);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Could not load applications.');
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [markSessionExpired, query]);

  async function review(application: Application, status: string) {
    setActiveReference(application.referenceId);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/applications/${encodeURIComponent(application.referenceId)}/review`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const result = (await response.json()) as { error?: string };
      if (response.status === 401) markSessionExpired();
      if (!response.ok) throw new Error(result.error ?? 'The review action was not saved.');
      setNotice(`${application.referenceId} updated to ${status}.`);
      const refreshed = await fetch(`/api/admin/applications?q=${encodeURIComponent(query)}`);
      const updated = (await refreshed.json()) as DashboardData & { error?: string };
      if (refreshed.status === 401) markSessionExpired();
      if (!refreshed.ok) throw new Error(updated.error ?? 'The review was saved, but the dashboard did not refresh.');
      setData(updated);
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : 'The review action was not saved.');
    } finally {
      setActiveReference(null);
    }
  }

  const cards = [
    ['Total applications', data.counts.total],
    ['Submitted', data.counts.submitted],
    ['Under review', data.counts.underReview],
    ['Approved members', data.counts.approved],
    ['Declined', data.counts.declined],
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
            <h2 id="applications-heading" className="font-serif text-2xl text-deep-navy">Membership applications</h2>
            <p className="mt-1 text-sm text-charcoal/70">Searches application name, school/college, and verified email.</p>
          </div>
          <label className="w-full sm:max-w-sm">
            <span className="sr-only">Search applications</span>
            <input className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search applications" maxLength={80} />
          </label>
        </div>

        {error && <p className="text-sm text-red-800" role="alert">{error}</p>}
        {notice && <p className="text-sm text-green-800" role="status">{notice}</p>}
        {loading && <p className="text-sm text-charcoal/70" role="status">Loading applications…</p>}
        {!loading && data.applications.length === 0 && <p className="card text-sm text-charcoal/80">No applications match this search.</p>}

        <div className="space-y-4">
          {data.applications.map((application) => (
            <article key={application.referenceId} className="card">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-champagne-gold">{application.referenceId} · {application.status}</p>
                  <h3 className="mt-1 font-serif text-xl text-deep-navy">{application.fullName}</h3>
                  <p className="text-sm text-charcoal/80">{application.email} · {application.academicLevel} · {application.school}</p>
                </div>
                <p className="text-xs text-charcoal/70">Submitted {application.submittedAt ? new Date(application.submittedAt).toISOString().replace('T', ' ').slice(0, 19) + ' UTC' : 'Processing'}</p>
              </div>

              <details className="mt-4 border-t border-champagne-gold/25 pt-4">
                <summary className="cursor-pointer font-medium text-deep-navy">Application details</summary>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  <div><dt className="font-semibold">Research interests</dt><dd className="whitespace-pre-wrap">{application.researchInterests}</dd></div>
                  <div><dt className="font-semibold">Relevant skills</dt><dd className="whitespace-pre-wrap">{application.skills || 'Not provided'}</dd></div>
                  <div><dt className="font-semibold">Motivation</dt><dd className="whitespace-pre-wrap">{application.motivation}</dd></div>
                  <div><dt className="font-semibold">Availability</dt><dd className="whitespace-pre-wrap">{application.availability}</dd></div>
                </dl>
              </details>

              {reviewOptions[application.status as keyof typeof reviewOptions]?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {reviewOptions[application.status as keyof typeof reviewOptions].map((status) => (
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
