'use client';

import { useState, type FormEvent } from 'react';
import { readableFirestoreError } from '@/lib/firebase/errors';
import { submitContactMessageClient } from '@/lib/firebase/firestore-client';

const categories = ['General', 'Research', 'FRSIC', 'Collaboration'] as const;

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setReferenceId(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const body = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      category: String(formData.get('category') ?? ''),
      subject: String(formData.get('subject') ?? ''),
      message: String(formData.get('message') ?? ''),
      privacyAcknowledged: formData.get('privacyAcknowledged') === 'on',
    };

    try {
      const result = await submitContactMessageClient(body);
      setReferenceId(result.referenceId);
      form.reset();
    } catch (submitError) {
      setError(
        readableFirestoreError(submitError, 'The message could not be sent. Please try again.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (referenceId) {
    return (
      <section className="card border-l-4 border-l-champagne-gold" aria-live="polite">
        <h2 className="mb-3 font-serif text-2xl text-deep-navy">Message received</h2>
        <p className="mb-2 text-sm">
          Reference ID: <strong>{referenceId}</strong>
        </p>
        <p className="text-sm leading-relaxed">
          Thank you. Your inquiry has been stored securely. An authorized administrator will review it.
        </p>
      </section>
    );
  }

  return (
    <form className="space-y-5" onSubmit={(event) => void submit(event)} noValidate>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="name">
          Name
        </label>
        <input
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
          id="name"
          name="name"
          autoComplete="name"
          maxLength={100}
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="email">
          Email
        </label>
        <input
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="category">
          Inquiry category
        </label>
        <select
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
          id="category"
          name="category"
          required
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="subject">
          Subject
        </label>
        <input
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
          id="subject"
          name="subject"
          maxLength={150}
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="message">
          Message
        </label>
        <textarea
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
          id="message"
          name="message"
          rows={5}
          maxLength={4000}
          required
        />
      </div>
      <div className="rounded-md border border-champagne-gold/40 bg-ivory p-4">
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input className="mt-1 accent-deep-navy" type="checkbox" name="privacyAcknowledged" required />
          <span>
            I understand that this inquiry is stored for review and will not be used for research or publication without further consent.
          </span>
        </label>
      </div>
      {error && (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      <button
        className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={submitting}
      >
        {submitting ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
