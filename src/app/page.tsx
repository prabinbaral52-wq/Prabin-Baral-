import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="site-container py-10 sm:py-16">
      <section className="mb-16 grid items-center gap-10 md:grid-cols-[1.2fr_0.8fr] md:gap-16">
        <div className="order-2 md:order-1">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-champagne-gold">Student Researcher · Nepal</p>
          <h1 className="mb-6 font-serif text-5xl font-semibold leading-tight text-deep-navy md:text-6xl">Prabin Baral</h1>
          <p className="mb-6 max-w-2xl text-lg leading-relaxed text-charcoal/90">
            Exploring how students learn to ask better questions, gather evidence, and think scientifically.
          </p>
          <p className="mb-8 max-w-2xl leading-relaxed text-charcoal/80">
            My current research interests center on inquiry and research competencies in Nepal&apos;s secondary schools, alongside the proposed Field Research &amp; Scientific Inquiry Club (FRSIC).
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/frsic" className="btn-primary">Explore FRSIC</Link>
            <Link href="/about" className="btn-secondary">About Me</Link>
          </div>
        </div>
        <div className="order-1 flex justify-center md:order-2">
          <div className="relative h-64 w-64 overflow-hidden rounded-full border-4 border-champagne-gold/40 bg-ivory shadow-lg sm:h-80 sm:w-80">
            <Image
              src="https://avatars.githubusercontent.com/u/311973983?v=4"
              alt="Prabin Baral"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="frsic-heading" className="card mb-14 border-l-4 border-l-champagne-gold sm:p-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">A proposed initiative</p>
        <h2 id="frsic-heading" className="mb-4 font-serif text-2xl text-deep-navy sm:text-3xl">Field Research &amp; Scientific Inquiry Club</h2>
        <p className="mb-5 max-w-3xl leading-relaxed text-charcoal/90">
          FRSIC is a proposed student-led initiative to make careful observation, ethical fieldwork, and scientific inquiry more accessible to secondary students.
        </p>
        <p className="text-sm text-charcoal/70">
          The initiative is not represented as institutionally approved. Faculty advisory arrangements and membership policies remain to be confirmed.
        </p>
        <Link href="/frsic" className="mt-6 inline-flex font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4">Learn about the proposal <span aria-hidden="true" className="ml-2">→</span></Link>
      </section>

      <section aria-labelledby="research-heading" className="mb-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Questions before conclusions</p>
            <h2 id="research-heading" className="font-serif text-3xl text-deep-navy">Research overview</h2>
          </div>
          <Link href="/projects" className="font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4">View project directory</Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <div className="card">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-champagne-gold">Flagship topic · Proposed</p>
            <h3 className="mb-3 font-serif text-xl text-deep-navy">From Curriculum to Classroom</h3>
            <p className="text-sm leading-relaxed">Investigating the development of scientific inquiry and research competencies in Nepal&apos;s secondary schools.</p>
          </div>
          <div className="card">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-champagne-gold">Approach</p>
            <h3 className="mb-3 font-serif text-xl text-deep-navy">Evidence before claims</h3>
            <p className="text-sm leading-relaxed">A commitment to transparent methods, careful documentation, and ethical, collaborative inquiry.</p>
          </div>
          <div className="card">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-champagne-gold">Focus areas</p>
            <h3 className="mb-3 font-serif text-xl text-deep-navy">Learning to investigate</h3>
            <p className="text-sm leading-relaxed">Research methods in secondary education, inquiry-based learning, and responsible scientific practice.</p>
          </div>
        </div>
      </section>

      <section className="border-t border-champagne-gold/30 pt-8">
        <p className="text-sm leading-relaxed text-charcoal/75">This site distinguishes planned work from verified activity. No completed research outcomes or formal approvals are claimed.</p>
      </section>
    </div>
  );
}
