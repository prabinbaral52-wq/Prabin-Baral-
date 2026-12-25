'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { readableFirestoreError } from '@/lib/firebase/errors';
import {
  getAdminContactMessagesClient,
  reviewContactMessageClient,
  type AdminContactDashboard,
  type AdminContactRecord,
} from '@/lib/firebase/firestore-client';

const reviewOptions = {
  New: ['Reviewed', 'Archived'],
  Reviewed: ['Archived'],
  Archived: [],
} as const;

export function ContactMessagesPanel() {
  const { authReady, firebaseUser, administrator } = useAuth();
  const [data, setData] = useState<AdminContactDashboard | null>(null);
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
      void getAdminContactMessagesClient(query)
        .then((result) => {
          if (!active) return;
          setData(result);
          setError(null);
        })
        .catch((loadError: unknown) => {
          if (!active) return;
          setError(readableFirestoreError(loadError, 'Could not load contact messages.'));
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

  async function review(message: AdminContactRecord, status: string) {
    if (!firebaseUser) return;
    setActiveReference(message.referenceId);
    setError(null);
    setNotice(null);
    try {
      await reviewContactMessageClient(message, status, firebaseUser);
      setNotice(`${message.referenceId} updated to ${status}.`);
      const updated = await getAdminContactMessagesClient(query);
      setData(updated);
    } catch (reviewError) {
      setError(readableFirestoreError(reviewError, 'The status change was not saved.'));
    } finally {
      setActiveReference(null);
    }
  }

  if (!data && !error) {
    return (
      <p className="text-sm text-charcoal/70" role="status">
        Loading contact messages…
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
    ['Total messages', dashboard.counts.total],
    ['New', dashboard.counts.new],
    ['Reviewed', dashboard.counts.reviewed],
    ['Archived', dashboard.counts.archived],
  ] as const;

  return (
    <section aria-labelledby="contact-heading" className="space-y-6">
      <div>
        <h2 id="contact-heading" className="font-serif text-2xl text-deep-navy">
          Contact messages
        </h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Search by name, email, subject, reference ID, or category. Only authorized administrators can view these messages.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, count]) => (
          <article className="card p-4" key={label}>
            <p className="text-xs font-medium text-charcoal/70">{label}</p>
            <p className="mt-2 font-serif text-3xl text-deep-navy">{count}</p>
          </article>
        ))}
      </div>

      <label className="block w-full sm:max-w-sm">
        <span className="sr-only">Search contact messages</span>
        <input
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search messages"
          maxLength={80}
        />
      </label>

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
          Loading…
        </p>
      )}
      {!loading && dashboard.messages.length === 0 && (
        <p className="card text-sm text-charcoal/80">No messages match this search.</p>
      )}

      <div className="space-y-4">
        {dashboard.messages.map((message) => (
          <article key={message.referenceId} className="card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne-gold">
                  {message.referenceId} · {message.status}
                </p>
                <h3 className="mt-1 font-serif text-xl text-deep-navy">{message.subject}</h3>
                <p className="text-sm text-charcoal/80">
                  {message.name} · {message.email} · {message.category}
                </p>
              </div>
              <p className="text-xs text-charcoal/70">
                Submitted{' '}
                {message.submittedAt ? new Date(message.submittedAt).toLocaleString() : 'Processing'}
              </p>
            </div>
            <details className="mt-4 border-t border-champagne-gold/25 pt-4">
              <summary className="cursor-pointer font-medium text-deep-navy">
                Message details
              </summary>
              <p className="mt-4 whitespace-pre-wrap text-sm">{message.message}</p>
            </details>
            {reviewOptions[message.status]?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {reviewOptions[message.status].map((status) => (
                  <button
                    className="rounded border border-champagne-gold px-3 py-2 text-sm font-medium text-deep-navy hover:bg-ivory disabled:opacity-60"
                    key={status}
                    type="button"
                    disabled={activeReference !== null}
                    onClick={() => void review(message, status)}
                  >
                    {activeReference === message.referenceId ? 'Saving…' : status}
                  </button>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
