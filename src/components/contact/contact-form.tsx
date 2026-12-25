'use client';

import { useState, type FormEvent } from 'react';
import { useAuth } from '@/components/auth/auth-provider';

const categories = ['General', 'Research', 'FRSIC', 'Collaboration'] as const;

export function ContactForm({ directWhatsAppUrl }: { directWhatsAppUrl?: string | null }) {
  const { user } = useAuth();
  const [nameInput, setNameInput] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const displayName = nameTouched ? nameInput : (user?.fullName ?? nameInput);
  const displayPhone = phoneTouched ? phoneInput : (user?.phone ?? phoneInput);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setReferenceId(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const body = {
      name: String(formData.get('name') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      email: String(formData.get('email') ?? ''),
      category: String(formData.get('category') ?? ''),
      subject: String(formData.get('subject') ?? ''),
      message: String(formData.get('message') ?? ''),
      privacyAcknowledged: formData.get('privacyAcknowledged') === 'on',
      website: String(formData.get('website') ?? ''),
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await response.json().catch(() => ({}))) as {
        referenceId?: string;
        error?: string;
      };
      if (!response.ok || !data.referenceId) {
        setError(data.error || 'The message could not be sent. Please check your details and try again.');
        return;
      }
      setReferenceId(data.referenceId);
      form.reset();
      setNameTouched(false);
      setPhoneTouched(false);
      setNameInput('');
      setPhoneInput('');
    } catch {
      setError('Network error while sending your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (referenceId) {
    return (
      <section className="card border-l-4 border-l-champagne-gold space-y-3" aria-live="polite">
        <h2 className="font-serif text-2xl text-deep-navy">Message received</h2>
        <p className="text-sm">
          Reference ID: <strong>{referenceId}</strong>
        </p>
        <p className="text-sm leading-relaxed text-charcoal/85">
          Thank you. Your inquiry has been stored securely and forwarded to Prabin Baral. Replies will be sent directly to your phone number on WhatsApp (or email if provided).
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => setReferenceId(null)}
            className="btn-secondary"
          >
            Send another inquiry
          </button>
          {directWhatsAppUrl && (
            <a
              className="btn-primary"
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat on WhatsApp
            </a>
          )}
        </div>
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
          value={displayName}
          onChange={(event) => {
            setNameTouched(true);
            setNameInput(event.target.value);
          }}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="phone">
          Phone / WhatsApp number
        </label>
        <input
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={24}
          required
          placeholder="98XXXXXXXX or +977..."
          value={displayPhone}
          onChange={(event) => {
            setPhoneTouched(true);
            setPhoneInput(event.target.value);
          }}
        />
        <p className="mt-1 text-xs text-charcoal/70">
          Used so Prabin can reply to your inquiry directly on WhatsApp.
        </p>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="email">
          Email <span className="font-normal text-charcoal/65">(optional)</span>
        </label>
        <input
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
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
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className="rounded-md border border-champagne-gold/40 bg-ivory p-4">
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input className="mt-1 accent-deep-navy" type="checkbox" name="privacyAcknowledged" required />
          <span>
            I understand that this inquiry is stored privately for review and will not be used for research or publication without further consent.
          </span>
        </label>
      </div>
      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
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
