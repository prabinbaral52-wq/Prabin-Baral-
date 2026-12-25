import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'FRSIC Membership',
  description: 'Learn about and apply for membership in the proposed Field Research & Scientific Inquiry Club.',
};

export default function MembershipPage() {
  return (
    <div className="site-container max-w-4xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
        FRSIC · Proposed initiative
      </p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">Membership</h1>
      <div className="card mb-6 border-l-4 border-l-champagne-gold">
        <p className="leading-relaxed">
          Interested students can create a private account using only their <strong>Full Name</strong>, <strong>Phone Number</strong>, and a <strong>4–6 digit PIN</strong> (no Google account required) to submit a membership application and track live status updates. Submission does not mean acceptance, institutional approval, or consent to participate in research.
        </p>
      </div>
      <section className="mb-8 space-y-3">
        <h2 className="font-serif text-2xl text-deep-navy">Before you apply</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
          <li>Use your active phone / WhatsApp number so Prabin Baral can share updates or coordinate directly via WhatsApp.</li>
          <li>Choose a 4–6 digit PIN you will remember—this keeps your application status and member access private.</li>
          <li>Only information needed for membership review is requested. Do not include unrelated sensitive information.</li>
          <li>The application is not research data. Any future research participation or publication involving a minor requires separate parent/guardian permission and age-appropriate student assent before that research begins.</li>
        </ul>
      </section>
      <div className="flex flex-wrap gap-3">
        <Link className="btn-primary" href="/membership/apply">
          Start an application
        </Link>
        <Link className="btn-secondary" href="/membership/status">
          Check status
        </Link>
        <Link className="btn-secondary" href="/contact">
          Ask a question
        </Link>
      </div>
    </div>
  );
}
