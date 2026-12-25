import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthControl } from '@/components/auth/auth-control';

export const metadata: Metadata = {
  title: 'FRSIC Membership',
  description: 'Learn about and apply for membership in the proposed Field Research & Scientific Inquiry Club.',
};

export default function MembershipPage() {
  return (
    <div className="site-container max-w-4xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">FRSIC · Proposed initiative</p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">Membership</h1>
      <div className="card mb-6 border-l-4 border-l-champagne-gold">
        <p className="leading-relaxed">The membership application workflow is provided for the proposed FRSIC initiative and requires Firebase Authentication and server-side Firestore configuration to be enabled. Submission does not mean acceptance, membership, institutional approval, or consent to participate in research.</p>
      </div>
      <section className="mb-8 space-y-3">
        <h2 className="font-serif text-2xl text-deep-navy">Before you apply</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
          <li>Sign in with a Google account whose email is verified. That verified address is used for application contact.</li>
          <li>Only information needed for membership review is requested. Do not include sensitive information.</li>
          <li>Applicants can view only their own application. An authorized administrator makes membership decisions.</li>
          <li>The application is not research data. Any future research participation or publication involving a minor requires separate parent/guardian permission and age-appropriate student assent before that research begins.</li>
        </ul>
      </section>
      <div className="mb-8 flex flex-wrap gap-3">
        <Link className="btn-primary" href="/membership/apply">Start an application</Link>
        <Link className="btn-secondary" href="/membership/status">Check application status</Link>
      </div>
      <div className="card">
        <h2 className="mb-3 font-serif text-xl text-deep-navy">Account</h2>
        <AuthControl showConfigHint />
      </div>
    </div>
  );
}
