import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { AuthControl } from '@/components/auth/auth-control';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { getMembership } from '@/lib/membership/service';
import { isFirebaseInfraError } from '@/lib/server/api';
import { getPageUserResult } from '@/lib/server/auth';

export const metadata: Metadata = {
  title: 'Member Area',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function MemberPage() {
  const cookieStore = await cookies();
  const authResult = await getPageUserResult(cookieStore.get('__session')?.value);

  if (authResult.status === 'unavailable') {
    return (
      <div className="site-container max-w-3xl py-12 sm:py-16">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Private account area</p>
        <h1 className="mb-4 font-serif text-4xl text-deep-navy">Service temporarily unavailable</h1>
        <section className="card">
          <p className="text-sm leading-relaxed text-charcoal/80">{authResult.message}</p>
        </section>
      </div>
    );
  }

  if (authResult.status !== 'authenticated') {
    return (
      <div className="site-container max-w-3xl py-12 sm:py-16">
        <h1 className="mb-5 font-serif text-4xl text-deep-navy">Member area</h1>
        <p className="mb-5 text-sm">Sign in with the Google account associated with your approved membership.</p>
        <AuthControl showConfigHint />
      </div>
    );
  }

  const user = authResult.user;
  let membership;
  try {
    membership = await getMembership(getAdminFirestore(), user.uid);
  } catch (error) {
    if (isFirebaseInfraError(error)) {
      return (
        <div className="site-container max-w-3xl py-12 sm:py-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Private account area</p>
          <h1 className="mb-4 font-serif text-4xl text-deep-navy">Membership status unavailable</h1>
          <section className="card">
            <p className="text-sm leading-relaxed text-charcoal/80">
              Membership verification could not reach Firestore. Verify server credentials and IAM permissions for this project.
            </p>
          </section>
        </div>
      );
    }
    throw error;
  }

  if (!membership) {
    return (
      <div className="site-container max-w-3xl py-12 sm:py-16">
        <h1 className="mb-4 font-serif text-4xl text-deep-navy">Member area</h1>
        <p className="mb-5 text-sm">Member access is available only after an administrator approves your application.</p>
        <Link className="font-medium underline" href="/membership/status">View your application status</Link>
      </div>
    );
  }

  return (
    <div className="site-container max-w-3xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Private account area</p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">Welcome, {user.displayName || 'FRSIC member'}</h1>
      <section className="card">
        <h2 className="mb-3 font-serif text-2xl text-deep-navy">Membership status</h2>
        <p className="text-sm">Approved · Reference {membership.applicationReferenceId}</p>
        <p className="mt-2 text-sm text-charcoal/70">This account area confirms your approved membership. No research participation or publication consent is implied.</p>
      </section>
    </div>
  );
}
