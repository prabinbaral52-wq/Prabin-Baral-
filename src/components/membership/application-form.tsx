'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { AuthFormCard } from '@/components/auth/auth-control';
import { useAuth } from '@/components/auth/auth-provider';

interface ExistingApplication {
  referenceId: string;
  status: string;
}

export function ApplicationForm() {
  const { authReady, user } = useAuth();
  const [checkingExisting, setCheckingExisting] = useState(false);
  const [existingApp, setExistingApp] = useState<ExistingApplication | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) setCheckingExisting(true);
        return fetch('/api/membership/applications', { method: 'GET', cache: 'no-store' });
      })
      .then(async (response) => {
        if (!active || !response.ok) return;
        const data = (await response.json()) as {
          application?: ExistingApplication | null;
        };
        if (active && data.application) {
          setExistingApp(data.application);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setCheckingExisting(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const body = {
      academicLevel: String(formData.get('academicLevel') ?? ''),
      school: String(formData.get('school') ?? ''),
      researchInterests: String(formData.get('researchInterests') ?? ''),
      skills: String(formData.get('skills') ?? ''),
      motivation: String(formData.get('motivation') ?? ''),
      availability: String(formData.get('availability') ?? ''),
      privacyNoticeAcknowledged: formData.get('privacyNoticeAcknowledged') === 'on',
    };

    try {
      const response = await fetch('/api/membership/applications', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await response.json().catch(() => ({}))) as {
        referenceId?: string;
        error?: string;
      };
      if (!response.ok || !data.referenceId) {
        setError(data.error || 'The application could not be submitted. Please check your entries.');
        return;
      }
      setReferenceId(data.referenceId);
      form.reset();
    } catch {
      setError('Network error while submitting your application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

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
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
            Step 1 of 2
          </p>
          <h2 className="font-serif text-2xl text-deep-navy">Sign in with Phone &amp; Name</h2>
          <p className="text-sm leading-relaxed text-charcoal/85">
            Create an account or sign in using your <strong>Full Name</strong>, <strong>Phone Number</strong>, and a personal <strong>4–6 digit PIN</strong>.
          </p>
          <p className="text-sm leading-relaxed text-charcoal/85">
            Your phone number allows Prabin Baral to follow up or share your membership decision directly on WhatsApp, while your PIN keeps your application private.
          </p>
        </section>
        <section className="card">
          <AuthFormCard initialTab="register" />
        </section>
      </div>
    );
  }

  if (checkingExisting) {
    return (
      <section className="card">
        <p className="text-sm text-charcoal/75">Checking existing application records…</p>
      </section>
    );
  }

  if (existingApp) {
    return (
      <section className="card border-l-4 border-l-champagne-gold space-y-3" aria-live="polite">
        <h2 className="font-serif text-2xl text-deep-navy">Application already on file</h2>
        <p className="text-sm">
          Reference ID: <strong>{existingApp.referenceId}</strong>
        </p>
        <p className="text-sm">
          Current status: <strong>{existingApp.status}</strong>
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link className="btn-primary" href="/membership/status">
            View application status
          </Link>
          {existingApp.status === 'Approved' && (
            <Link className="btn-secondary" href="/member">
              Open Member Area
            </Link>
          )}
        </div>
      </section>
    );
  }

  if (referenceId) {
    return (
      <section className="card border-l-4 border-l-champagne-gold space-y-3" aria-live="polite">
        <h2 className="font-serif text-2xl text-deep-navy">Application submitted</h2>
        <p className="text-sm">
          Reference ID: <strong>{referenceId}</strong>
        </p>
        <p className="text-sm leading-relaxed text-charcoal/85">
          Status: <strong>Submitted</strong>. Your application has been sent to Prabin Baral for review. You can check live updates anytime on the status page or expect a WhatsApp follow-up on <strong>{user.phone}</strong>.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link className="btn-primary" href="/membership/status">
            Track status
          </Link>
          <Link className="btn-secondary" href="/membership">
            Back to membership
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form className="space-y-5" onSubmit={(event) => void submit(event)}>
      <div className="rounded-md border border-champagne-gold/40 bg-ivory p-4 text-sm">
        <p className="font-medium text-deep-navy">
          Applying as: {user.fullName} · {user.phone}
        </p>
        <p className="mt-1 text-xs text-charcoal/75">
          Your verified account name and phone number are attached automatically.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="academicLevel">
          Grade or academic level
        </label>
        <input
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
          id="academicLevel"
          name="academicLevel"
          type="text"
          maxLength={80}
          required
          placeholder="e.g., Grade 11 / Undergraduate Year 1"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="school">
          School or college
        </label>
        <input
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
          id="school"
          name="school"
          type="text"
          autoComplete="organization"
          maxLength={120}
          required
          placeholder="e.g., Vinayak Siddha College"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="researchInterests">
          Research interests
        </label>
        <textarea
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal"
          id="researchInterests"
          name="researchInterests"
          rows={3}
          maxLength={1500}
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="skills">
          Relevant skills <span className="font-normal text-charcoal/65">(optional)</span>
        </label>
        <textarea
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal"
          id="skills"
          name="skills"
          rows={2}
          maxLength={1000}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="motivation">
          Why would you like to join FRSIC?
        </label>
        <textarea
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal"
          id="motivation"
          name="motivation"
          rows={4}
          maxLength={2000}
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="availability">
          Availability
        </label>
        <textarea
          className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal"
          id="availability"
          name="availability"
          rows={2}
          maxLength={500}
          required
        />
      </div>
      <div className="rounded-md border border-champagne-gold/40 bg-ivory p-4">
        <p className="mb-3 text-sm leading-relaxed">
          This information is collected only for membership review. It is not research data and will not be used for research or publication. Membership is not consent to participate in research. Before any future research participation or publication involving a minor, separate parent/guardian permission and the student&apos;s age-appropriate assent will be obtained.
        </p>
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input
            className="mt-1 accent-deep-navy"
            type="checkbox"
            name="privacyNoticeAcknowledged"
            required
          />
          <span>I have read and understand this privacy and research-participation notice.</span>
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
        {submitting ? 'Submitting…' : 'Submit application'}
      </button>
    </form>
  );
}
