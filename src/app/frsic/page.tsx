export const metadata = {
  title: 'FRSIC',
};

export default function FrsicPage() {
  return (
    <div className="site-container max-w-4xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">A proposal · Not yet formally approved</p>
      <h1 className="mb-4 font-serif text-4xl text-deep-navy sm:text-5xl">Field Research &amp; Scientific Inquiry Club</h1>
      <p className="mb-10 text-lg text-charcoal/75">FRSIC</p>

      <section className="card mb-6 sm:p-8">
        <h2 className="mb-4 font-serif text-2xl text-deep-navy">About the club</h2>
        <p className="leading-relaxed">A proposed student-led initiative focused on building practical skills in field research and scientific inquiry among secondary school students. The initiative is associated with Prabin Baral&apos;s research interests and Vinayak Siddha College; institutional approval has not been confirmed.</p>
      </section>

      <section className="card mb-6 sm:p-8">
        <h2 className="mb-4 font-serif text-2xl text-deep-navy">Vision &amp; mission</h2>
        <p className="leading-relaxed"><strong>Vision:</strong> Secondary students in Nepal confidently design, conduct, and document small-scale scientific inquiries.</p>
        <p className="mt-3 leading-relaxed"><strong>Mission:</strong> Provide structured opportunities, resources, and collaborative spaces for developing research competencies, subject to future approval and capacity.</p>
      </section>

      <section className="card mb-6 sm:p-8">
        <h2 className="mb-4 font-serif text-2xl text-deep-navy">Core objectives</h2>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed">
          <li>Introduce basic research methodology appropriate for secondary students</li>
          <li>Support field observation and data recording skills</li>
          <li>Promote ethical standards in student research</li>
          <li>Encourage collaborative project work</li>
        </ul>
      </section>

      <section className="card mb-6 sm:p-8">
        <h2 className="mb-4 font-serif text-2xl text-deep-navy">Research focus areas</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          <li className="rounded-md bg-warm-white p-4">Inquiry and research competencies in secondary education</li>
          <li className="rounded-md bg-warm-white p-4">Field observation and evidence recording</li>
          <li className="rounded-md bg-warm-white p-4">Research literacy and documentation</li>
          <li className="rounded-md bg-warm-white p-4">Ethical, student-centered scientific practice</li>
        </ul>
      </section>

      <section className="card mb-6 sm:p-8">
        <h2 className="mb-4 font-serif text-2xl text-deep-navy">Flagship research topic</h2>
        <p className="font-medium leading-relaxed">From Curriculum to Classroom: Investigating the Development of Scientific Inquiry and Research Competencies in Nepal&apos;s Secondary Schools.</p>
        <p className="mt-3 text-sm text-charcoal/70">Status: Proposed. No data collection or formal study has begun.</p>
      </section>

      <section className="card mb-6 sm:p-8">
        <h2 className="mb-4 font-serif text-2xl text-deep-navy">Proposed organisation</h2>
        <p className="mb-3 text-sm text-charcoal/75">Every role below is a proposal only and requires confirmation.</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Student Coordinator (proposed)</li>
          <li>Faculty Advisor (proposed; no advisor has been confirmed)</li>
          <li>Research and documentation leads (proposed)</li>
          <li>Project teams for specific inquiries</li>
        </ul>
      </section>

      <section className="card mb-6 sm:p-8">
        <h2 className="mb-4 font-serif text-2xl text-deep-navy">Membership &amp; activities</h2>
        <p className="leading-relaxed">Membership criteria, application procedures, and club activities have not been approved or established. No applications or membership decisions are currently being accepted through this website.</p>
        <p className="mt-3 text-sm text-charcoal/70">Potential future activities include methodology workshops, guided observation, research reading groups, and collaborative student projects; these are ideas, not scheduled events.</p>
      </section>

      <section className="card sm:p-8">
        <h2 className="mb-4 font-serif text-2xl text-deep-navy">Research philosophy</h2>
        <p className="leading-relaxed">Student inquiry should be safe, voluntary, age-appropriate, and respectful of privacy. Work involving people—especially minors—would require appropriate permissions, consent or assent, and ethical review before any data collection.</p>
      </section>
    </div>
  );
}