import Link from 'next/link';

export const metadata = {
  title: 'Founder Profile | Prabin Baral',
  description:
    'Learn about Prabin Baral, his research interests, engineering projects, and the motivation behind FRSIC.',
};

const interests = [
  {
    number: '01',
    title: 'Science Education',
    description:
      'Investigating how secondary-level students in Nepal develop scientific understanding, questioning abilities and practical inquiry competencies.',
  },
  {
    number: '02',
    title: 'Scientific Inquiry',
    description:
      'Exploring observation, experimentation, evidence collection, interpretation and the development of independent scientific thinking.',
  },
  {
    number: '03',
    title: 'Engineering & Technology',
    description:
      'Developing practical engineering tools and educational technologies that connect theoretical knowledge with real-world investigation.',
  },
  {
    number: '04',
    title: 'Accessible Science Learning',
    description:
      'Exploring affordable, hands-on learning approaches that can make scientific concepts more understandable and experimentally accessible.',
  },
];

const projects = [
  {
    category: 'SCIENCE EDUCATION RESEARCH',
    title: 'From Reproduction to Scientific Inquiry',
    status: 'Research direction under development',
    description:
      'An emerging research direction examining whether secondary science education in Nepal gives students meaningful opportunities to think independently, investigate questions and develop scientific inquiry skills.',
    detail:
      'The central concern is the gap between remembering scientific explanations and being able to investigate scientific questions. Further research and evidence collection are needed.',
  },
  {
    category: 'EDUCATIONAL ENGINEERING',
    title: 'MRI Principles Learning Kit',
    status: 'Concept and prototype specification',
    description:
      'A proposed low-cost, hands-on physics learning kit designed to introduce students to selected physical principles related to MRI, including magnetic alignment, electromagnets and resonance.',
    detail:
      'The learning design includes three activities and prediction-based learning. Physical construction, laboratory validation and school testing remain future development stages.',
  },
  {
    category: 'ENGINEERING SOFTWARE',
    title: 'Hardware Design Checker',
    status: 'Software engine under development',
    description:
      'An engineering project focused on building a deterministic circuit-design checking and analysis engine to help identify electrical design issues before physical implementation.',
    detail:
      'The development direction includes electrical rule checks, voltage and current calculations, component constraints, and explicit reporting of assumptions and unmodelled behaviour. Independent benchmarking and physical validation remain important next steps.',
  },
];

export default function AboutPage() {
  return (
    <main>
      {/* PROFILE HERO */}
      <section className="border-b border-deep-navy/10 bg-warm-white">
        <div className="site-container grid gap-10 py-16 sm:py-20 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
              FOUNDER PROFILE · NEPAL
            </p>

            <h1 className="mt-5 font-serif text-5xl font-semibold leading-tight text-deep-navy sm:text-6xl">
              Prabin Baral
            </h1>

            <p className="mt-4 text-lg font-medium text-charcoal/80">
              Founder &amp; Initiator of FRSIC
            </p>

            <p className="mt-7 max-w-2xl text-base leading-relaxed text-charcoal/80">
              A student interested in science education, scientific inquiry
              and engineering. My work explores how scientific knowledge
              can move beyond memorisation into observation, experimentation,
              evidence and practical understanding.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/frsic" className="btn-primary">
                Explore FRSIC
              </Link>
              <Link href="/projects" className="btn-secondary">
                Explore Projects
              </Link>
            </div>
          </div>

          <div className="border border-champagne-gold/40 bg-ivory p-8 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-champagne-gold">
              Professional Focus
            </p>

            <div className="mt-7 space-y-6">
              <div>
                <p className="font-serif text-2xl text-deep-navy">
                  Research
                </p>
                <p className="mt-1 text-sm text-charcoal/65">
                  Science education and inquiry-based learning
                </p>
              </div>

              <div className="border-t border-deep-navy/10 pt-5">
                <p className="font-serif text-2xl text-deep-navy">
                  Engineering
                </p>
                <p className="mt-1 text-sm text-charcoal/65">
                  Hardware analysis and educational technology
                </p>
              </div>

              <div className="border-t border-deep-navy/10 pt-5">
                <p className="font-serif text-2xl text-deep-navy">
                  Education
                </p>
                <p className="mt-1 text-sm text-charcoal/65">
                  Accessible and practical scientific learning
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BIOGRAPHY */}
      <section className="site-container grid gap-8 py-16 sm:py-20 md:grid-cols-[0.65fr_1.35fr] md:gap-16">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
            01 · Biography
          </p>
          <h2 className="mt-3 font-serif text-3xl text-deep-navy sm:text-4xl">
            The person behind the work.
          </h2>
        </div>

        <div className="space-y-5 leading-relaxed text-charcoal/80">
          <p>
            I am Prabin Baral, a student at Vinayak Siddha College in
            Nepal. My interests bring together scientific research,
            engineering and the improvement of science education.
          </p>

          <p>
            I am particularly interested in the difference between
            understanding a scientific concept and being able to use
            scientific methods to investigate something independently.
            Knowing an explanation is important, but students should
            also have opportunities to ask questions, examine evidence,
            test ideas and communicate what they discover.
          </p>

          <p>
            This interest has shaped two connected directions in my
            work: exploring challenges in science education and
            developing practical engineering and educational projects.
          </p>
        </div>
      </section>

      {/* MOTIVATION */}
      <section className="border-y border-deep-navy/10 bg-ivory">
        <div className="site-container grid gap-8 py-16 sm:py-20 md:grid-cols-[0.65fr_1.35fr] md:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
              02 · Motivation
            </p>
            <h2 className="mt-3 font-serif text-3xl text-deep-navy sm:text-4xl">
              Why scientific inquiry matters.
            </h2>
          </div>

          <div>
            <p className="text-lg leading-relaxed text-charcoal/85">
              One question continues to motivate my interest in
              education: are students getting enough opportunities
              to practise science, or are they mainly learning how
              to reproduce scientific information?
            </p>

            <p className="mt-5 leading-relaxed text-charcoal/75">
              My observations have raised concerns about limited
              access to practical investigation, the use of rehearsed
              demonstrations in some school projects, and the pressure
              to prioritise examination preparation. These observations
              are starting points for investigation, not conclusions
              about every school or student in Nepal.
            </p>

            <p className="mt-5 leading-relaxed text-charcoal/75">
              I want to understand these challenges through careful
              research and explore practical ways to make scientific
              inquiry more accessible.
            </p>
          </div>
        </div>
      </section>

      {/* RESEARCH INTERESTS */}
      <section className="site-container py-16 sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
          03 · Areas of Interest
        </p>

        <h2 className="mt-3 font-serif text-3xl text-deep-navy sm:text-4xl">
          Research interests
        </h2>

        <p className="mt-5 max-w-2xl leading-relaxed text-charcoal/70">
          The following areas guide my current learning, project
          development and research interests.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {interests.map((item) => (
            <article
              key={item.number}
              className="border border-deep-navy/10 bg-white p-7"
            >
              <p className="text-sm font-semibold tracking-widest text-champagne-gold">
                {item.number}
              </p>
              <h3 className="mt-5 font-serif text-2xl text-deep-navy">
                {item.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/70">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* PROJECTS */}
      <section className="border-y border-deep-navy/10 bg-ivory">
        <div className="site-container py-16 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
            04 · Current Work
          </p>

          <h2 className="mt-3 font-serif text-3xl text-deep-navy sm:text-4xl">
            Projects &amp; development
          </h2>

          <p className="mt-5 max-w-2xl leading-relaxed text-charcoal/70">
            These projects represent different parts of my interest
            in research, engineering and practical science education.
            Each is presented according to its actual development stage.
          </p>

          <div className="mt-10 space-y-5">
            {projects.map((project, index) => (
              <article
                key={project.title}
                className="border border-deep-navy/10 bg-white p-7 sm:p-9"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold tracking-[0.16em] text-champagne-gold">
                    {project.category}
                  </p>
                  <span className="border border-deep-navy/10 px-3 py-1 text-xs text-charcoal/65">
                    {project.status}
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-2xl text-deep-navy sm:text-3xl">
                  {project.title}
                </h3>

                <p className="mt-4 max-w-3xl leading-relaxed text-charcoal/80">
                  {project.description}
                </p>

                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-charcoal/65">
                  {project.detail}
                </p>
              </article>
            ))}
          </div>

          <Link
            href="/projects"
            className="mt-8 inline-flex font-semibold text-deep-navy underline decoration-champagne-gold underline-offset-4"
          >
            Visit the project directory →
          </Link>
        </div>
      </section>

      {/* FRSIC */}
      <section className="site-container grid gap-8 py-16 sm:py-20 md:grid-cols-[0.7fr_1.3fr] md:gap-16">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
            05 · Initiative
          </p>
          <h2 className="mt-3 font-serif text-3xl text-deep-navy sm:text-4xl">
            Building the FRSIC vision.
          </h2>
        </div>

        <div>
          <p className="text-lg leading-relaxed text-charcoal/85">
            The Field Research &amp; Scientific Inquiry Club (FRSIC)
            is a proposed student-led initiative intended to encourage
            research-oriented learning among secondary-level students.
          </p>

          <p className="mt-5 leading-relaxed text-charcoal/75">
            Its proposed direction includes scientific observation,
            ethical fieldwork, collaborative investigation and
            opportunities for students to learn how evidence is
            collected and interpreted.
          </p>

          <p className="mt-5 leading-relaxed text-charcoal/75">
            My role as initiator is to develop the concept, explore
            its educational direction and work towards establishing
            a responsible organisational structure.
          </p>

          <p className="mt-5 border-l-2 border-champagne-gold pl-5 text-sm leading-relaxed text-charcoal/65">
            FRSIC remains a proposed initiative. Formal institutional
            approval and confirmed advisory arrangements are not
            claimed on this profile.
          </p>

          <Link href="/frsic" className="btn-primary mt-8 inline-flex">
            Learn about FRSIC
          </Link>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="bg-deep-navy text-white">
        <div className="site-container py-16 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
            06 · Research Philosophy
          </p>

          <h2 className="mt-5 max-w-3xl font-serif text-3xl leading-tight sm:text-5xl">
            Scientific progress begins with questions and depends on evidence.
          </h2>

          <div className="mt-10 grid gap-8 border-t border-white/15 pt-8 sm:grid-cols-3">
            <div>
              <h3 className="font-serif text-xl text-champagne-gold">
                Evidence
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                Claims should be supported by observations, reliable
                information and appropriate analysis.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-xl text-champagne-gold">
                Transparency
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                Methods, limitations, assumptions and uncertainty
                should be communicated honestly.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-xl text-champagne-gold">
                Responsibility
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                Research should respect people, ethical principles
                and the limits of available evidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VISION */}
      <section className="site-container py-16 sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-gold">
          07 · Long-Term Vision
        </p>

        <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-deep-navy sm:text-5xl">
          Contributing to a stronger culture of scientific inquiry in Nepal.
        </h2>

        <p className="mt-6 max-w-3xl leading-relaxed text-charcoal/75">
          My long-term ambition is to contribute to science education
          through carefully conducted research, practical engineering
          projects and accessible learning experiences. I also aim
          to develop as a researcher whose work can contribute to
          wider scientific and educational discussions.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/projects" className="btn-primary">
            Explore my projects
          </Link>
          <Link href="/contact" className="btn-secondary">
            Contact
          </Link>
        </div>

        <p className="mt-12 border-t border-deep-navy/10 pt-6 text-xs leading-relaxed text-charcoal/50">
          This profile describes current interests, proposed research
          directions and projects under development. It does not
          claim completed studies, validated engineering results,
          institutional appointments or achievements that have not
          been established.
        </p>
      </section>
    </main>
  );
}
