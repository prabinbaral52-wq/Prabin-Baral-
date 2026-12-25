import Image from 'next/image';
import Link from 'next/link';

const researchAreas = [
  {
    number: '01',
    title: 'Science Education',
    description:
      'Exploring how science is taught and experienced by secondary-level students in Nepal.',
  },
  {
    number: '02',
    title: 'Scientific Inquiry',
    description:
      'Understanding how students develop observation, questioning, investigation and evidence-based reasoning skills.',
  },
  {
    number: '03',
    title: 'Practical Learning',
    description:
      'Exploring accessible ways to connect scientific concepts with hands-on experimentation and real-world observation.',
  },
];

export default function HomePage() {
  return (
    <main>
      {/* HERO */}
      <section className="border-b border-deep-navy/10 bg-warm-white">
        <div className="site-container grid gap-12 py-16 sm:py-20 md:grid-cols-[1.15fr_0.85fr] md:items-center md:py-28">
          <div>
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-champagne-gold">
              PRABIN BARAL · RESEARCH & SCIENTIFIC INQUIRY
            </p>

            <h1 className="max-w-3xl font-serif text-5xl font-semibold leading-[1.12] text-deep-navy sm:text-6xl lg:text-7xl">
              Curiosity Leads to Discovery.
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-charcoal/80">
              Advancing scientific inquiry, evidence-based learning and
              practical research opportunities for students in Nepal.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/frsic" className="btn-primary">
                Explore FRSIC
              </Link>
              <Link href="/about" className="btn-secondary">
                About the Founder
              </Link>
            </div>

            <p className="mt-8 text-xs font-medium uppercase tracking-wider text-charcoal/50">
              Independent student-led research initiative · Nepal
            </p>
          </div>

          <div className="relative">
            <div className="border border-champagne-gold/40 bg-ivory p-7 sm:p-10">
              <div className="mb-8 flex items-center justify-between border-b border-deep-navy/15 pb-5">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-deep-navy">
                  Research Philosophy
                </span>
                <span className="text-sm text-champagne-gold">01 / 03</span>
              </div>

              <p className="font-serif text-3xl leading-snug text-deep-navy sm:text-4xl">
                Ask better questions.
              </p>
              <div className="my-5 h-px w-16 bg-champagne-gold" />
              <p className="font-serif text-3xl leading-snug text-deep-navy sm:text-4xl">
                Seek reliable evidence.
              </p>
              <div className="my-5 h-px w-16 bg-champagne-gold" />
              <p className="font-serif text-3xl leading-snug text-deep-navy sm:text-4xl">
                Build meaningful knowledge.
              </p>

              <p className="mt-9 text-sm leading-relaxed text-charcoal/65">
                A commitment to thoughtful investigation, transparency and
                responsible scientific learning.
              </p>
            </div>

            <div className="absolute -bottom-3 -right-3 -z-10 h-full w-full border border-champagne-gold/40" />
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="site-container py-16 sm:py-20">
        <div className="grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
              The Purpose
            </p>
            <h2 className="mt-3 font-serif text-3xl leading-tight text-deep-navy sm:text-4xl">
              Making room for scientific thinking.
            </h2>
          </div>

          <div className="max-w-3xl">
            <p className="text-lg leading-relaxed text-charcoal/85">
              Science education should go beyond remembering definitions and
              reproducing established explanations. Students also need
              opportunities to observe, question, investigate and interpret
              evidence.
            </p>
            <p className="mt-5 leading-relaxed text-charcoal/70">
              This work explores how research-oriented learning and practical
              scientific inquiry can become more accessible within Nepal&apos;s
              secondary education environment.
            </p>
          </div>
        </div>
      </section>

      {/* RESEARCH AREAS */}
      <section className="border-y border-deep-navy/10 bg-ivory">
        <div className="site-container py-16 sm:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
                Areas of Exploration
              </p>
              <h2 className="mt-3 font-serif text-3xl text-deep-navy sm:text-4xl">
                Research Focus
              </h2>
            </div>

            <Link
              href="/projects"
              className="text-sm font-semibold text-deep-navy underline decoration-champagne-gold underline-offset-4"
            >
              Explore projects →
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {researchAreas.map((area) => (
              <article
                key={area.number}
                className="border border-deep-navy/10 bg-white p-7"
              >
                <span className="text-sm font-semibold tracking-widest text-champagne-gold">
                  {area.number}
                </span>
                <h3 className="mt-7 font-serif text-2xl text-deep-navy">
                  {area.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-charcoal/70">
                  {area.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FRSIC */}
      <section className="site-container py-16 sm:py-20">
        <div className="border border-deep-navy/15 bg-white">
          <div className="grid md:grid-cols-[1fr_1.1fr]">
            <div className="bg-deep-navy p-8 text-white sm:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
                A Proposed Initiative
              </p>

              <h2 className="mt-5 font-serif text-3xl leading-tight sm:text-4xl">
                Field Research &amp; Scientific Inquiry Club
              </h2>

              <p className="mt-5 text-sm leading-relaxed text-white/75">
                FRSIC · Building a culture of scientific curiosity and
                evidence-based learning.
              </p>

              <Link
                href="/frsic"
                className="mt-9 inline-flex border border-champagne-gold px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Discover FRSIC →
              </Link>
            </div>

            <div className="p-8 sm:p-12">
              <h3 className="font-serif text-2xl text-deep-navy">
                Why FRSIC?
              </h3>

              <p className="mt-5 leading-relaxed text-charcoal/75">
                The proposed initiative aims to encourage secondary students
                to engage with scientific questions through observation,
                ethical fieldwork, collaborative investigation and
                documentation.
              </p>

              <div className="mt-8 border-l-2 border-champagne-gold pl-5">
                <p className="text-sm leading-relaxed text-charcoal/65">
                  FRSIC is currently a proposed initiative. Institutional
                  approval, faculty advisory arrangements and membership
                  policies have not yet been confirmed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOUNDER */}
      <section className="border-y border-deep-navy/10 bg-ivory">
        <div className="site-container grid gap-8 py-16 sm:py-20 md:grid-cols-[0.65fr_1.35fr] md:items-center md:gap-16">
          <div className="relative flex aspect-square w-full max-w-xs items-end justify-center overflow-hidden border border-champagne-gold/50 bg-warm-white">
            <Image
              src="/images/founder/prabin-baral-profile.png"
              alt="Portrait of Prabin Baral"
              width={673}
              height={673}
              priority
              className="h-full w-full object-contain object-bottom"
            />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
              Founder &amp; Initiator
            </p>

            <h2 className="mt-3 font-serif text-4xl text-deep-navy sm:text-5xl">
              Prabin Baral
            </h2>

            <p className="mt-5 max-w-2xl leading-relaxed text-charcoal/80">
              Interested in scientific research, engineering and the
              development of meaningful learning opportunities for students
              in Nepal. Initiating FRSIC as a proposed platform for promoting
              scientific inquiry and research-oriented education.
            </p>

            <Link
              href="/about"
              className="mt-7 inline-flex font-semibold text-deep-navy underline decoration-champagne-gold underline-offset-4"
            >
              Read the founder profile →
            </Link>
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="site-container py-14 sm:py-16">
        <div className="flex flex-col justify-between gap-6 border-b border-deep-navy/15 pb-10 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
              Research with Responsibility
            </p>
            <h2 className="mt-3 max-w-xl font-serif text-3xl text-deep-navy sm:text-4xl">
              Questions matter. Evidence matters more.
            </h2>
          </div>

          <Link href="/contact" className="btn-primary">
            Get in touch
          </Link>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-charcoal/55">
          This website distinguishes proposed activities from verified work.
          It does not claim completed research outcomes or formal institutional
          approval that has not been established.
        </p>
      </section>
    </main>
  );
}
