import type { Metadata } from 'next';
import { MemberGate } from '@/components/membership/member-gate';

export const metadata: Metadata = {
  title: 'Member Area',
  robots: { index: false, follow: false },
};

export default function MemberPage() {
  return <MemberGate />;
}
