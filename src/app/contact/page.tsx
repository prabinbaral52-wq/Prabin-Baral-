export const metadata = {
  title: 'Contact',
};

export default function ContactPage() {
  return (
    <div className="site-container max-w-4xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Get in touch</p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">Contact</h1>
      <p className="mb-8 max-w-2xl leading-relaxed text-charcoal/80">The inquiry categories below describe the intended scope for future contact channels; they are not currently accepting submissions.</p>
      <div className="grid gap-6 sm:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 font-serif text-2xl text-deep-navy">Inquiry topics</h2>
          <ul className="space-y-4 text-sm leading-relaxed">
            <li><strong>General:</strong> Questions about Prabin&apos;s research interests and the FRSIC proposal.</li>
            <li><strong>Student:</strong> Future membership or research participation information.</li>
            <li><strong>Research:</strong> Discussion of a research question or proposal.</li>
            <li><strong>Institutional:</strong> Potential collaboration or partnership inquiries.</li>
          </ul>
        </section>
        <aside className="card border-l-4 border-l-champagne-gold">
          <h2 className="mb-3 font-serif text-2xl text-deep-navy">No public submission channel yet</h2>
          <p className="text-sm leading-relaxed text-charcoal/80">A verified contact address and secure inquiry service have not been configured. No form is shown because submissions cannot yet be securely delivered or tracked.</p>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/70">For privacy, do not send student, personal, or sensitive information through an unconfigured channel.</p>
        </aside>
      </div>
    </div>
  );
}