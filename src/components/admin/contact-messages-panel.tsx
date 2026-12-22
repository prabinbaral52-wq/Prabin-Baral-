'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';

interface ContactMessage {
  referenceId: string;
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  status: string;
  submittedAt: string | null;
  reviewedAt: string | null;
}

interface ContactDashboard {
  counts: { total: number; new: number; reviewed: number; archived: number };
  messages: ContactMessage[];
}

const reviewOptions = {
  New: ['Reviewed', 'Archived'],
  Reviewed: ['Archived'],
  Archived: [],
} as const;

export function ContactMessagesPanel() {
  const { markSessionExpired } = useAuth();
  const [data, setData] = useState<ContactDashboard | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeReference, setActiveReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/admin/contact?q=${encodeURIComponent(query)}`);
        const result = (await response.json()) as ContactDashboard & { error?: string };
        if (response.status === 401) markSessionExpired();
        if (!response.ok) throw new Error(result.error ?? 'Could not load contact messages.');
        setData(result);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Could not load contact messages.');
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [markSessionExpired, query]);

  async function review(message: ContactMessage, status: string) {
    setActiveReference(message.referenceId);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/contact/${encodeURIComponent(message.referenceId)}/review`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const result = (await response.json()) as { error?: string };
      if (response.status === 401) markSessionExpired();
      if (!response.ok) throw new Error(result.error ?? 'The status change was not saved.');
      setNotice(`${message.referenceId} updated to ${status}.`);
      const refreshed = await fetch(`/api/admin/contact?q=${encodeURIComponent(query)}`);
      const updated = (await refreshed.json()) as ContactDashboard & { error?: string };
      if (refreshed.status === 401) markSessionExpired();
      if (!refreshed.ok) throw new Error(updated.error ?? 'The change was saved, but the list did not refresh.');
      setData(updated);
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : 'The status change was not saved.');
    } finally {
      setActiveReference(null);
    }
  }

  if (!data) return <p className="text-sm text-charcoal/70" role="status">Loading contact messages…</p>;

  const cards = [
    ['Total messages', data.counts.total],
    ['New', data.counts.new],
    ['Reviewed', data.counts.reviewed],
    ['Archived', data.counts.archived],
  ] as const;

  return (
    <section aria-labelledby="contact-heading" className="space-y-6 border-t border-champagne-gold/30 pt-10">
      <div>
        <h2 id="contact-heading" className="font-serif text-2xl text-deep-navy">Contact messages</h2>
        <p className="mt-1 text-sm text-charcoal/70">Search by name, email, subject, or category. Only authorized administrators can view these messages.</p>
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

      {error && <p className="text-sm text-red-800" role="alert">{error}</p>}
      {notice && <p className="text-sm text-green-800" role="status">{notice}</p>}
      {loading && <p className="text-sm text-charcoal/70" role="status">Loading…</p>}
      {!loading && data.messages.length === 0 && <p className="card text-sm text-charcoal/80">No messages match this search.</p>}

      <div className="space-y-4">
        {data.messages.map((message) => (
          <article key={message.referenceId} className="card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne-gold">{message.referenceId} · {message.status}</p>
                <h3 className="mt-1 font-serif text-xl text-deep-navy">{message.subject}</h3>
                <p className="text-sm text-charcoal/80">{message.name} · {message.email} · {message.category}</p>
              </div>
              <p className="text-xs text-charcoal/70">Submitted {message.submittedAt ? new Date(message.submittedAt).toLocaleString() : 'Processing'}</p>
            </div>
            <details className="mt-4 border-t border-champagne-gold/25 pt-4">
              <summary className="cursor-pointer font-medium text-deep-navy">Message details</summary>
              <p className="mt-4 whitespace-pre-wrap text-sm">{message.message}</p>
            </details>
            {reviewOptions[message.status as keyof typeof reviewOptions]?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {reviewOptions[message.status as keyof typeof reviewOptions].map((status) => (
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
