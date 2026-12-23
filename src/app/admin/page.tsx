import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { AdminDashboard } from '@/components/admin/admin-dashboard';
import { ContactMessagesPanel } from '@/components/admin/contact-messages-panel';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { getAdminDashboard } from '@/lib/membership/service';
import { getAdminPageUser } from '@/lib/server/auth';

export const metadata: Metadata = {
  title: 'FRSIC Administration',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const cookieStore = await cookies();
  const user = await getAdminPageUser(cookieStore.get('__session')?.value);
  if (!user) notFound();

  const dashboard = await getAdminDashboard(getAdminFirestore());
  return (
    <div className="site-container max-w-6xl py-10 sm:py-14">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Restricted · Authorized administrator</p>
      <h1 className="mb-2 font-serif text-4xl text-deep-navy sm:text-5xl">FRSIC Administration</h1>
      <p className="mb-8 text-sm text-charcoal/70">Signed in as {user.email}. Review actions are checked again by the server before they are saved.</p>
      <AdminDashboard initialData={dashboard} />
      <div className="mt-14 border-t border-champagne-gold/30 pt-10">
        <ContactMessagesPanel />
      </div>
    </div>
  );
}
