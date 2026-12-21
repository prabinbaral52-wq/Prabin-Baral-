export const metadata = {
  title: 'Projects',
};

const projects = [
  {
    title: 'From Curriculum to Classroom',
    status: 'Proposed',
    problem: 'Limited documented understanding of how scientific inquiry competencies develop in Nepal secondary classrooms.',
    objectives: 'Map existing practices; identify opportunities for structured inquiry experiences.',
    methodology: 'Literature review and proposed classroom observations (not yet started).',
  },
];

export default function ProjectsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif text-deep-navy mb-8">Research Projects</h1>
      <p className="mb-8 text-charcoal/80">All projects are currently in proposed or early planning stages. No completed or published studies are listed.</p>
      <div className="space-y-6">
        {projects.map((p) => (
          <article key={p.title} className="card">
            <div className="flex justify-between items-start mb-3">
              <h2 className="text-xl font-serif text-deep-navy">{p.title}</h2>
              <span className="text-xs px-2 py-1 bg-champagne-gold/20 text-deep-navy rounded">{p.status}</span>
            </div>
            <p className="text-sm mb-2"><strong>Problem:</strong> {p.problem}</p>
            <p className="text-sm mb-2"><strong>Objectives:</strong> {p.objectives}</p>
            <p className="text-sm"><strong>Methodology:</strong> {p.methodology}</p>
          </article>
        ))}
      </div>
    </div>
  );
}