import type { Metadata } from 'next';
import { MemberArea } from '@/components/membership/member-area';

export const metadata: Metadata = {
  title: 'Member Area',
  robots: { index: false, follow: false },
};

export default function MemberPage() {
  return (
    <div className="site-container max-w-3xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
        FRSIC
      </p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy">Member area</h1>
      <MemberArea />
    </div>
  );
}
