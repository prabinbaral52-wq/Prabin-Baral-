import Image from 'next/image';

export const metadata = {
  title: 'Research & Engineering Projects',
  description:
    'Explore the research directions and engineering projects initiated by Prabin Baral.',
};

const projects = [
  {
    number: '01',
    category: 'SCIENCE EDUCATION RESEARCH',
    title: 'From Curriculum to Classroom',
    fullTitle:
      "Investigating the Development of Scientific Inquiry and Research Competencies in Nepal's Secondary Schools.",
    status: 'Proposed research',
    problem:
      'There is a need to better understand how scientific inquiry is taught, practised and experienced by secondary-level students in Nepal.',
    objective:
      'Explore how students develop scientific inquiry competencies and identify opportunities for more meaningful, practical research experiences.',
    approach:
      'The research methodology has not yet been finalised. A future study would require a defined research protocol, literature review and relevant institutional permissions.',
    progress:
      'Research direction identified. Formal study and data collection have not begun.',
    next:
      'Develop research questions, review relevant literature and prepare a suitable research proposal.',
    code: 'RESEARCH / 2026',
  },
  {
    number: '02',
    category: 'PHYSICS EDUCATION · ENGINEERING',
    title: 'MRI Principles Learning Kit',
    fullTitle:
      'A Hands-on Educational Kit for Understanding Selected Physical Principles Behind Magnetic Resonance Imaging.',
    status: 'Concept and specification',
    problem:
      'Advanced scientific technologies can be difficult to understand when students only encounter them through textbooks and illustrations.',
    objective:
      'Explore a low-cost educational kit that introduces selected principles related to MRI, including magnetic alignment, electromagnetism and resonance.',
    approach:
      'The concept focuses on safe, simplified educational demonstrations. It is not intended to function as an MRI machine or for clinical use.',
    progress:
      'Educational concept and prototype direction under development. A validated physical prototype is not yet available.',
    next:
      'Develop the learning objectives, component requirements and a safe prototype specification.',
    code: 'EDUCATION / PROTOTYPE',
  },
  {
    number: '03',
    category: 'SOFTWARE ENGINEERING · ELECTRONICS',
    title: 'Hardware Design Checker',
    fullTitle:
      'A Deterministic Analysis Engine for Evaluating Electronic Circuit Designs Before Physical Implementation.',
    status: 'Engine under development',
    problem:
      'Students and early-stage hardware designers need ways to identify potential circuit design issues before purchasing components or building a physical circuit.',
    objective:
      'Develop a deterministic engine for circuit calculations, electrical rule checks and component constraint evaluation.',
    approach:
      'The intended architecture separates circuit models, numerical solvers, component constraints and verification logic. Results should communicate their assumptions and certainty.',
    progress:
      'Core development includes sources, resistors and LEDs. Broader modelling, independent benchmarking and physical validation remain future work.',
    next:
      'Extend supported component models, strengthen verification and compare results against trusted reference methods.',
    code: 'ENGINEERING / SOFTWARE',
  },
];

export default function ProjectsPage() {
  return (
    <main className="site-container max-w-6xl py-12 sm:py-16">
      <section className="mb-16 border-b border-champagne-gold/30 pb-12 sm:mb-20 sm:pb-16">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-champagne-gold">
          Prabin Baral · Project Directory
        </p>

        <div className="grid gap-8 md:grid-cols-[1.5fr_0.7fr] md:items-end">
          <div>
            <h1 className="max-w-3xl font-serif text-4xl leading-tight text-deep-navy sm:text-6xl">
              Ideas into
              <span className="block italic text-champagne-gold">
                meaningful work.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-charcoal/80 sm:text-lg">
              A growing portfolio of research directions and engineering
              initiatives focused on scientific learning, practical
              understanding and accessible technology.
            </p>
          </div>

          <div className="border-l-2 border-champagne-gold py-2 pl-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-charcoal/50">
              Portfolio focus
            </p>
            <p className="mt-3 font-serif text-xl leading-relaxed text-deep-navy">
              Research.
              <br />
              Experimentation.
              <br />
              Engineering.
            </p>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <div className="relative overflow-hidden rounded-2xl border border-champagne-gold/30">
          <Image
            src="/images/projects/projects-overview.png"
            alt="Conceptual overview of science education research, MRI learning and hardware design verification"
            width={1672}
            height={941}
            priority
            className="h-auto w-full object-cover"
          />
        </div>
        <p className="mt-2 text-xs text-charcoal/50">
          Visual overview of the research and engineering initiatives.
        </p>
      </section>

      <section className="mb-12 grid gap-4 sm:grid-cols-3">
        {[
          ['01', 'Research direction'],
          ['01', 'Learning-kit concept'],
          ['01', 'Engineering engine'],
        ].map(([number, label]) => (
          <div
            key={label}
            className="border border-champagne-gold/25 bg-white/50 p-5"
          >
            <p className="font-serif text-3xl text-deep-navy">{number}</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-charcoal/60">
              {label}
            </p>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-champagne-gold">
              Selected work
            </p>
            <h2 className="font-serif text-3xl text-deep-navy sm:text-4xl">
              Projects in development
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-6 text-charcoal/60">
            Each project displays its current stage honestly. Proposed work
            and ongoing development are distinguished from completed results.
          </p>
        </div>

        <div className="space-y-7">
          {projects.map((project) => (
            <article
              key={project.number}
              className="card overflow-hidden sm:p-8"
            >
              {project.number === '01' && (
                <div className="mb-7 overflow-hidden rounded-xl border border-champagne-gold/25">
                  <Image
                    src="/images/projects/science-education-research.png"
                    alt="Conceptual science education research laboratory with books, microscope and research notebook"
                    width={1672}
                    height={941}
                    className="h-auto max-h-80 w-full object-cover"
                  />
                  <p className="px-4 py-2 text-xs text-charcoal/50">
                    Concept illustration · Science Education Research
                  </p>
                </div>
              )}

              {project.number === '02' && (
            <div className="mb-7 overflow-hidden rounded-xl border border-champagne-gold/25">
              <Image
                src="/images/projects/mri-learning-kit.png"
                alt="Concept illustration of an MRI scanner, brain imaging principles and magnetic field learning topics"
                width={836}
                height={471}
                className="h-auto w-full object-cover"
              />
              <p className="px-4 py-2 text-xs text-charcoal/50">
                Concept illustration · MRI Principles Learning Kit
              </p>
            </div>
          )}

          {project.number === '03' && (
            <div className="mb-7 overflow-hidden rounded-xl border border-champagne-gold/25">
              <Image
                src="/images/projects/hardware-design-checker.png"
                alt="Concept illustration of circuit verification software and a printed circuit board"
                width={836}
                height={471}
                className="h-auto w-full object-cover"
              />
              <p className="px-4 py-2 text-xs text-charcoal/50">
                Concept illustration · Hardware Design Checker
              </p>
            </div>
          )}

          <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-champagne-gold/20 pb-5">
                <div className="flex items-center gap-3">
                  <span className="font-serif text-2xl text-champagne-gold">
                    {project.number}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal/60">
                    {project.category}
                  </span>
                </div>

                <span className="rounded-full border border-champagne-gold/50 px-3 py-1.5 text-xs font-semibold text-deep-navy">
                  {project.status}
                </span>
              </div>

              <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
                <div>
                  <h3 className="font-serif text-2xl leading-snug text-deep-navy sm:text-3xl">
                    {project.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-charcoal/65">
                    {project.fullTitle}
                  </p>

                  <div className="mt-7">
                    <p className="text-xs font-semibold uppercase tracking-widest text-champagne-gold">
                      Project overview
                    </p>
                    <p className="mt-3 text-sm leading-7 text-charcoal/80">
                      {project.objective}
                    </p>
                  </div>

                  <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal/40">
                    {project.code}
                  </p>
                </div>

                <div className="space-y-5 border-t border-champagne-gold/20 pt-6 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
                  <div>
                    <h4 className="text-sm font-semibold text-deep-navy">
                      The problem
                    </h4>
                    <p className="mt-2 text-sm leading-7 text-charcoal/75">
                      {project.problem}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-deep-navy">
                      Approach
                    </h4>
                    <p className="mt-2 text-sm leading-7 text-charcoal/75">
                      {project.approach}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 grid gap-5 border-t border-champagne-gold/20 pt-6 sm:grid-cols-2">
                <div>
                  <h4 className="text-sm font-semibold text-deep-navy">
                    Current progress
                  </h4>
                  <p className="mt-2 text-sm leading-7 text-charcoal/75">
                    {project.progress}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-deep-navy">
                    Next milestone
                  </h4>
                  <p className="mt-2 text-sm leading-7 text-charcoal/75">
                    {project.next}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 border border-champagne-gold/30 bg-white/50 p-7 sm:mt-20 sm:p-10">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-champagne-gold">
          Research integrity
        </p>

        <h2 className="max-w-2xl font-serif text-2xl leading-snug text-deep-navy sm:text-3xl">
          Progress should be demonstrated, not simply claimed.
        </h2>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-charcoal/75">
          This portfolio distinguishes ideas, work in progress and verified
          outcomes. Research findings, technical validation, publications and
          completed prototypes will only be presented when supporting evidence
          is available.
        </p>

        <p className="mt-6 text-sm font-semibold text-deep-navy">
          Prabin Baral
        </p>
        <p className="mt-1 text-xs text-charcoal/55">
          Founder and Initiator · Proposed FRSIC
        </p>
      </section>
    </main>
  );
}
