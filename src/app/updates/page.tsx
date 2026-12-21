export const metadata = {
  title: 'Updates',
};

export default function UpdatesPage() {
  return (
    <div className="site-container max-w-4xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Announcements &amp; activity</p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">Updates</h1>
      <section className="card" aria-live="polite">
        <h2 className="mb-2 font-serif text-xl text-deep-navy">No published updates</h2>
        <p className="text-sm leading-relaxed text-charcoal/80">There are no verified public announcements, events, publications, or research progress updates to share at this time.</p>
      </section>
    </div>
  );
}