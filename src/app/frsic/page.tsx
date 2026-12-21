export const metadata = {
  title: 'FRSIC',
};

export default function FrsicPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif text-deep-navy mb-2">Field Research & Scientific Inquiry Club</h1>
      <p className="text-champagne-gold font-medium mb-8">FRSIC — Proposed Initiative</p>

      <section className="card mb-8">
        <h2 className="text-2xl font-serif mb-4">About the Club</h2>
        <p>A student-led club focused on building practical skills in field research and scientific inquiry among secondary school students.</p>
      </section>

      <section className="card mb-8">
        <h2 className="text-2xl font-serif mb-4">Vision and Mission</h2>
        <p><strong>Vision:</strong> Secondary students in Nepal confidently design, conduct, and document small-scale scientific inquiries.</p>
        <p className="mt-2"><strong>Mission:</strong> Provide structured opportunities, resources, and collaborative spaces for developing research competencies.</p>
      </section>

      <section className="card mb-8">
        <h2 className="text-2xl font-serif mb-4">Core Objectives</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Introduce basic research methodology appropriate for secondary students</li>
          <li>Support field observation and data recording skills</li>
          <li>Promote ethical standards in student research</li>
          <li>Encourage collaborative project work</li>
        </ul>
      </section>

      <section className="card mb-8">
        <h2 className="text-2xl font-serif mb-4">Flagship Research Topic</h2>
        <p className="font-medium">From Curriculum to Classroom: Investigating the Development of Scientific Inquiry and Research Competencies in Nepal's Secondary Schools.</p>
        <p className="text-sm mt-2 text-charcoal/70">Status: Proposed. No data collection or formal study has begun.</p>
      </section>

      <section className="card">
        <h2 className="text-2xl font-serif mb-4">Organisational Structure</h2>
        <p className="italic text-sm">All structures below are proposed and subject to institutional review.</p>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li>Student Coordinator (proposed)</li>
          <li>Faculty Advisor (to be confirmed)</li>
          <li>Project teams for specific inquiries</li>
        </ul>
      </section>
    </div>
  );
}