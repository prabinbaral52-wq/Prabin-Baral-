export const metadata = {
  title: 'Resources',
};

const categories = [
  { title: 'Research Methodology', description: 'Study design, research questions, sampling, and choosing appropriate methods.' },
  { title: 'Scientific Inquiry Toolkit', description: 'Observation, question formation, hypothesis development, and practical inquiry planning.' },
  { title: 'Data & Evidence', description: 'Responsible data collection, organization, interpretation, and communication.' },
  { title: 'Academic Research Documentation', description: 'Notes, reports, citations, presentation, and transparent research records.' },
  { title: 'Research Ethics & Standards', description: 'Consent, privacy, safety, integrity, and responsible research with people.' },
  { title: 'Research Development', description: 'Skills and learning pathways for growing as a student researcher.' },
];

export default function ResourcesPage() {
  return (
    <div className="site-container max-w-5xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Learning library · FRSIC proposal</p>
      <h1 className="mb-4 font-serif text-4xl text-deep-navy sm:text-5xl">Research resources</h1>
      <p className="mb-8 max-w-3xl leading-relaxed text-charcoal/80">A framework for a future student research library. No guides, PDFs, templates, or learning modules are represented as published here. Materials will be added only with appropriate permissions, citations, and review.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {categories.map((cat) => (
          <section key={cat.title} className="card">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-champagne-gold">Collection · Not yet published</p>
            <h2 className="font-serif text-xl text-deep-navy">{cat.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/75">{cat.description}</p>
          </section>
        ))}
      </div>
    </div>
  );
}