import { ContactForm } from '@/components/contact/contact-form';
import { buildWhatsAppUrl } from '@/lib/phone';

export const metadata = {
  title: 'Contact',
};

export default function ContactPage() {
  const adminWhatsApp = process.env.ADMIN_WHATSAPP_NUMBER?.trim() || '9779763332571';
  const directWhatsAppUrl = buildWhatsAppUrl(
    adminWhatsApp,
    'Hello Prabin, I am reaching out from your research website regarding FRSIC.',
  );

  return (
    <div className="site-container max-w-4xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
        Get in touch
      </p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">Contact</h1>
      <p className="mb-8 max-w-2xl leading-relaxed text-charcoal/80">
        Use the form below for general questions, research inquiries, FRSIC membership interest, or collaboration. Submissions are recorded securely and forwarded directly to Prabin Baral for a reply via WhatsApp.
      </p>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="card">
            <h2 className="mb-4 font-serif text-2xl text-deep-navy">Inquiry topics</h2>
            <ul className="space-y-4 text-sm leading-relaxed">
              <li>
                <strong>General:</strong> Questions about research interests and the FRSIC proposal.
              </li>
              <li>
                <strong>Research:</strong> Discussion of a research question or proposal.
              </li>
              <li>
                <strong>FRSIC:</strong> Membership or club-related inquiries.
              </li>
              <li>
                <strong>Collaboration:</strong> Potential partnership or institutional inquiries.
              </li>
            </ul>
          </section>

          {directWhatsAppUrl && (
            <section className="card border-l-4 border-l-champagne-gold">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
                Direct channel
              </p>
              <h2 className="mb-2 font-serif text-xl text-deep-navy">Prefer direct WhatsApp?</h2>
              <p className="mb-4 text-sm leading-relaxed text-charcoal/80">
                Using the contact form gives you a tracked Reference ID, or you can message Prabin directly on WhatsApp at <strong>+977 9763332571</strong>.
              </p>
              <a
                className="btn-secondary"
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Message on WhatsApp
              </a>
            </section>
          )}
        </div>
        <section className="card">
          <h2 className="mb-4 font-serif text-2xl text-deep-navy">Send a message</h2>
          <ContactForm directWhatsAppUrl={directWhatsAppUrl} />
        </section>
      </div>
    </div>
  );
}
