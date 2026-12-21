export const metadata = {
  title: 'Projects',
};

const projects = [
  {
    title: 'From Curriculum to Classroom',
    fullTitle: "From Curriculum to Classroom: Investigating the Development of Scientific Inquiry and Research Competencies in Nepal's Secondary Schools.",
    status: 'Proposed',
    problem: 'Limited documented understanding of how scientific inquiry competencies develop in Nepal secondary classrooms.',
    objectives: 'Explore how inquiry competencies are understood and identify opportunities for structured inquiry experiences.',
    methodology: 'A methodology has not been finalized. Any future literature review or classroom research would require a protocol and relevant permissions before work begins.',
    team: 'No project team has been confirmed.',
    documentation: 'No protocol or study documentation is currently published.',
    outcomes: 'No findings or outcomes; research has not begun.',
  },
];

export default function ProjectsPage() {
  return (
    <div className="site-container max-w-4xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Research directory</p>
      <h1 className="mb-5 font-serif text-4xl text-deep-navy sm:text-5xl">Projects</h1>
      <p className="mb-8 leading-relaxed text-charcoal/80">Project status is stated plainly. No completed or published studies are listed unless outcomes are verified and documentation is available.</p>
      <div className="space-y-6">
        {projects.map((p) => (
          <article key={p.title} className="card sm:p-8">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="mb-2 text-sm font-medium text-champagne-gold">{p.title}</p>
                <h2 className="max-w-2xl font-serif text-2xl leading-snug text-deep-navy">{p.fullTitle}</h2>
              </div>
              <span className="rounded-full border border-champagne-gold/60 px-3 py-1 text-xs font-semibold text-deep-navy">{p.status}</span>
            </div>
            <dl className="space-y-4 text-sm leading-relaxed">
              <div><dt className="font-semibold text-deep-navy">Research problem</dt><dd>{p.problem}</dd></div>
              <div><dt className="font-semibold text-deep-navy">Objectives</dt><dd>{p.objectives}</dd></div>
              <div><dt className="font-semibold text-deep-navy">Methodology</dt><dd>{p.methodology}</dd></div>
              <div><dt className="font-semibold text-deep-navy">Team</dt><dd>{p.team}</dd></div>
              <div><dt className="font-semibold text-deep-navy">Documentation &amp; outcomes</dt><dd>{p.documentation} {p.outcomes}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}