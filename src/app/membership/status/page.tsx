import type { Metadata } from 'next';
import { ApplicationStatus } from '@/components/membership/application-status';

export const metadata: Metadata = {
  title: 'Application Status',
  robots: { index: false, follow: false },
};

export default function MembershipStatusPage() {
  return (
    <div className="site-container max-w-3xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
        FRSIC membership
      </p>
      <h1 className="mb-6 font-serif text-4xl text-deep-navy sm:text-5xl">Application status</h1>
      <ApplicationStatus />
    </div>
  );
}
