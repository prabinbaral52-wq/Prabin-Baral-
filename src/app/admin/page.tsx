import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FRSIC Administration',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="site-container max-w-3xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
        Private administration
      </p>
      <h1 className="mb-4 font-serif text-4xl text-deep-navy">FRSIC Administration</h1>
      <section className="card space-y-4">
        <p className="text-sm leading-relaxed text-charcoal/85">
          All contact inquiries and membership applications are strictly server-locked in Firestore so visitor phone numbers and submissions cannot be read from any public browser.
        </p>
        <p className="text-sm leading-relaxed text-charcoal/85">
          Reviews run directly from your private <strong>Telegram Admin Bot</strong>: every new submission arrives with the sender&apos;s name, normalized phone number, one-tap <strong>Approve / Decline</strong> buttons (protected by your Telegram Chat ID and webhook secret), and a direct <strong>WhatsApp</strong> reply button for messaging applicants from <strong>+977 9763332571</strong>.
        </p>
        <p className="text-sm leading-relaxed text-charcoal/85">
          You can also inspect full records anytime in <strong>Firebase Console → Firestore Database</strong> (<code>contactMessages</code>, <code>applications</code>, <code>members</code>, and <code>auditLogs</code>).
        </p>
      </section>
    </div>
  );
}
