import { ContactForm } from '@/components/contact/contact-form';

export const metadata = {
  title: 'Contact',
};

export default function ContactPage() {
  return (
    <div className="site-container max-w-4xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Get in touch</p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">Contact</h1>
      <p className="mb-8 max-w-2xl leading-relaxed text-charcoal/80">Use the form below for general questions, research inquiries, FRSIC membership interest, or collaboration. Messages are stored securely for administrator review.</p>
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 font-serif text-2xl text-deep-navy">Inquiry topics</h2>
          <ul className="space-y-4 text-sm leading-relaxed">
            <li><strong>General:</strong> Questions about research interests and the FRSIC proposal.</li>
            <li><strong>Research:</strong> Discussion of a research question or proposal.</li>
            <li><strong>FRSIC:</strong> Membership or club-related inquiries.</li>
            <li><strong>Collaboration:</strong> Potential partnership or institutional inquiries.</li>
          </ul>
        </section>
        <section className="card">
          <h2 className="mb-4 font-serif text-2xl text-deep-navy">Send a message</h2>
          <ContactForm />
        </section>
      </div>
    </div>
  );
}
