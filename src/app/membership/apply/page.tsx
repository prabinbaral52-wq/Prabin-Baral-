import type { Metadata } from 'next';
import { ApplicationForm } from '@/components/membership/application-form';

export const metadata: Metadata = {
  title: 'Apply for Membership',
  robots: { index: false, follow: false },
};

export default function ApplyForMembershipPage() {
  return (
    <div className="site-container max-w-3xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
        FRSIC membership
      </p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">Membership application</h1>
      <p className="mb-8 leading-relaxed text-charcoal/80">
        Sign in with your Name, Phone Number, and PIN to submit your application. Applications are reviewed privately and updates appear live on your status page and via WhatsApp.
      </p>
      <ApplicationForm />
    </div>
  );
}
