'use client';

import { AdminDashboard } from '@/components/admin/admin-dashboard';
import { ContactMessagesPanel } from '@/components/admin/contact-messages-panel';
import { AuthControl } from '@/components/auth/auth-control';
import { useAuth } from '@/components/auth/auth-provider';

export function AdminGate() {
  const { authReady, identity, sessionActive, administrator } = useAuth();

  if (!authReady) {
    return (
      <div className="site-container max-w-3xl py-12 sm:py-16">
        <p className="text-sm text-charcoal/70" role="status">
          Checking administrator access…
        </p>
      </div>
    );
  }

  if (!identity || !sessionActive) {
    return (
      <div className="site-container max-w-3xl py-12 sm:py-16">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
          Restricted area
        </p>
        <h1 className="mb-4 font-serif text-4xl text-deep-navy">FRSIC Administration</h1>
        <section className="card space-y-4">
          <p className="text-sm leading-relaxed text-charcoal/80">
            Sign in with an authorized administrator Google account to review applications and contact inquiries.
          </p>
          <AuthControl showConfigHint />
        </section>
      </div>
    );
  }

  if (!administrator) {
    return (
      <div className="site-container max-w-3xl py-12 sm:py-16">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
          Restricted area
        </p>
        <h1 className="mb-4 font-serif text-4xl text-deep-navy">Access denied</h1>
        <section className="card">
          <p className="text-sm leading-relaxed text-charcoal/80">
            The account <strong>{identity.email}</strong> does not have administrator permissions for FRSIC.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="site-container max-w-6xl py-10 sm:py-14">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
        Restricted · Authorized administrator
      </p>
      <h1 className="mb-2 font-serif text-4xl text-deep-navy sm:text-5xl">FRSIC Administration</h1>
      <p className="mb-8 text-sm text-charcoal/70">
        Signed in as {identity.email}. Every review action is enforced by database security rules and logged.
      </p>
      <AdminDashboard />
      <div className="mt-14 border-t border-champagne-gold/30 pt-10">
        <ContactMessagesPanel />
      </div>
    </div>
  );
}
