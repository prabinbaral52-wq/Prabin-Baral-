export const metadata = {
  title: 'Resources',
};

const categories = [
  'Research Methodology',
  'Scientific Inquiry Toolkit',
  'Data & Evidence',
  'Academic Research Documentation',
  'Research Ethics & Standards',
  'Research Development',
];

export default function ResourcesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif text-deep-navy mb-4">FRSIC Research Library</h1>
      <p className="mb-8 text-charcoal/80">Structured resources to support student inquiry. Materials will be added only with appropriate permissions and citations.</p>
      <div className="grid md:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <div key={cat} className="card">
            <h2 className="font-serif text-lg text-deep-navy">{cat}</h2>
            <p className="text-sm text-charcoal/70 mt-2">Coming soon — curated guides and templates.</p>
          </div>
        ))}
      </div>
    </div>
  );
}