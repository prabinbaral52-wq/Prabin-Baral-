'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { AuthControl } from '@/components/auth/auth-control';

interface OwnApplication {
  referenceId: string;
  status: string;
  submittedAt: string | null;
}

const fields = [
  { name: 'fullName', label: 'Full name', required: true, maxLength: 100, autoComplete: 'name' },
  { name: 'academicLevel', label: 'Grade or academic level', required: true, maxLength: 80, autoComplete: 'off' },
  { name: 'school', label: 'School or college', required: true, maxLength: 120, autoComplete: 'organization' },
] as const;

export function ApplicationForm() {
  const { identity, sessionActive, markSessionExpired } = useAuth();
  const [accountState, setAccountState] = useState<{
    uid: string;
    existing: OwnApplication | null;
    error: string | null;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedApplication, setSubmittedApplication] = useState<{
    uid: string;
    referenceId: string;
  } | null>(null);

  useEffect(() => {
    if (!sessionActive || !identity) return;
    let active = true;
    const uid = identity.uid;
    void fetch('/api/membership/applications', { credentials: 'same-origin' })
      .then(async (response) => {
        if (!active) return;
        if (response.status === 404) {
          setAccountState({ uid, existing: null, error: null });
          return;
        }
        if (response.status === 401) {
          markSessionExpired();
          throw new Error('Your sign-in expired. Sign in again to continue.');
        }
        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(payload?.error ?? 'Your application status could not be loaded.');
        }
        const result = (await response.json()) as { application: OwnApplication };
        if (!active) return;
        setAccountState({ uid, existing: result.application, error: null });
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setAccountState({
          uid,
          existing: null,
          error: loadError instanceof Error ? loadError.message : 'Unable to load application status.',
        });
      });

    return () => {
      active = false;
    };
  }, [identity, markSessionExpired, sessionActive]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const formData = new FormData(event.currentTarget);
    const body = {
      fullName: formData.get('fullName'),
      academicLevel: formData.get('academicLevel'),
      school: formData.get('school'),
      researchInterests: formData.get('researchInterests'),
      skills: formData.get('skills'),
      motivation: formData.get('motivation'),
      availability: formData.get('availability'),
      privacyNoticeAcknowledged: formData.get('privacyNoticeAcknowledged') === 'on',
    };

    try {
      const response = await fetch('/api/membership/applications', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as { application?: OwnApplication; error?: string };
      if (!response.ok || !result.application) {
        if (response.status === 401) markSessionExpired();
        throw new Error(result.error ?? 'The application could not be submitted.');
      }
      setSubmittedApplication({ uid: identity!.uid, referenceId: result.application.referenceId });
      setAccountState({ uid: identity!.uid, existing: result.application, error: null });
      event.currentTarget.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'The application could not be submitted.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!identity || !sessionActive) {
    return (
      <section className="card">
        <h2 className="mb-3 font-serif text-2xl text-deep-navy">Sign in to apply</h2>
        <p className="mb-4 text-sm leading-relaxed">Use a verified Google account. Your email address is taken from that verified sign-in; it cannot be entered or changed on this form.</p>
        <AuthControl showConfigHint />
      </section>
    );
  }

  const currentAccount = accountState?.uid === identity.uid ? accountState : null;
  const currentSubmission = submittedApplication?.uid === identity.uid ? submittedApplication : null;
  if (!currentAccount) return <p role="status">Checking your application status…</p>;
  if (currentAccount.error) return <p className="text-sm text-red-800" role="alert">{currentAccount.error}</p>;

  if (currentSubmission) {
    return (
      <section className="card border-l-4 border-l-champagne-gold" aria-live="polite">
        <h2 className="mb-3 font-serif text-2xl text-deep-navy">Application submitted</h2>
        <p className="mb-2 text-sm">Reference ID: <strong>{currentSubmission.referenceId}</strong></p>
        <p className="mb-4 text-sm">Status: <strong>Submitted</strong>. Submission does not grant membership; an authorized administrator must review it.</p>
        <Link className="font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4" href="/membership/status">Track application status</Link>
      </section>
    );
  }

  if (currentAccount.existing && currentAccount.existing.status !== 'Declined') {
    return (
      <section className="card">
        <h2 className="mb-3 font-serif text-2xl text-deep-navy">Application already on file</h2>
        <p className="mb-2 text-sm">Reference ID: <strong>{currentAccount.existing.referenceId}</strong></p>
        <p className="mb-4 text-sm">Status: <strong>{currentAccount.existing.status}</strong>. You can submit another application only after a decline.</p>
        <Link className="font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4" href="/membership/status">Track application status</Link>
      </section>
    );
  }

  return (
    <form className="space-y-5" onSubmit={(event) => void submit(event)}>
      {currentAccount.existing?.status === 'Declined' && (
        <p className="rounded-md border border-champagne-gold/40 bg-ivory p-4 text-sm">
          Your previous application was declined. You may submit a new application if you wish.
        </p>
      )}
      <p className="text-sm text-charcoal/80">Signed in as <strong>{identity.email}</strong></p>
      {fields.map((field) => (
        <div key={field.name}>
          <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor={field.name}>{field.label}</label>
          <input
            className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal focus:border-deep-navy"
            id={field.name}
            name={field.name}
            autoComplete={field.autoComplete}
            maxLength={field.maxLength}
            required={field.required}
          />
        </div>
      ))}
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="researchInterests">Research interests</label>
        <textarea className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal" id="researchInterests" name="researchInterests" rows={3} maxLength={1500} required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="skills">Relevant skills</label>
        <textarea className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal" id="skills" name="skills" rows={2} maxLength={1000} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="motivation">Why would you like to join FRSIC?</label>
        <textarea className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal" id="motivation" name="motivation" rows={4} maxLength={2000} required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="availability">Availability</label>
        <textarea className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-charcoal" id="availability" name="availability" rows={2} maxLength={500} required />
      </div>
      <div className="rounded-md border border-champagne-gold/40 bg-ivory p-4">
        <p className="mb-3 text-sm leading-relaxed">This information is collected only for membership review. It is not research data and will not be used for research or publication. Membership is not consent to participate in research. Before any future research participation or publication involving a minor, separate parent/guardian permission and the student&apos;s age-appropriate assent will be obtained.</p>
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input className="mt-1 accent-deep-navy" type="checkbox" name="privacyNoticeAcknowledged" required />
          <span>I have read and understand this privacy and research-participation notice.</span>
        </label>
      </div>
      {error && <p className="text-sm text-red-800" role="alert">{error}</p>}
      <button className="btn-primary disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit application'}
      </button>
    </form>
  );
}
