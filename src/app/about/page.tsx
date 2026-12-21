export const metadata = {
  title: 'About Me',
};

export default function AboutPage() {
  return (
    <div className="site-container max-w-4xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">Student Researcher · Nepal</p>
      <h1 className="mb-8 font-serif text-4xl text-deep-navy sm:text-5xl">About me</h1>
      <div className="space-y-10">
        <section>
          <p className="text-lg leading-relaxed text-charcoal/90">I am Prabin Baral, a student researcher affiliated with Vinayak Siddha College, Nepal. I am interested in how young people develop the confidence and practical skills to investigate questions around them.</p>
        </section>
        <section>
          <h2 className="mb-3 font-serif text-2xl text-deep-navy">Research interests</h2>
          <ul className="list-inside list-disc space-y-2 text-charcoal/85">
            <li>Scientific inquiry competencies in secondary education</li>
            <li>Field research methods and responsible documentation</li>
            <li>Student-led collaborative investigation</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-3 font-serif text-2xl text-deep-navy">Educational background</h2>
          <p className="leading-relaxed text-charcoal/85">I am affiliated with Vinayak Siddha College, Nepal. Further details about my studies are not published here because they have not been independently provided for this profile.</p>
        </section>
        <section>
          <h2 className="mb-3 font-serif text-2xl text-deep-navy">Research philosophy</h2>
          <p className="leading-relaxed text-charcoal/85">Research should be accessible, ethical, and grounded in real contexts. I value careful observation, transparent documentation, and collaboration over premature claims.</p>
        </section>
        <section>
          <h2 className="mb-3 font-serif text-2xl text-deep-navy">Leadership &amp; collaboration</h2>
          <p className="leading-relaxed text-charcoal/85">The proposed Field Research &amp; Scientific Inquiry Club (FRSIC) reflects an interest in creating structured opportunities for students to practice inquiry together. Its organisation and any advisory arrangements remain subject to confirmation.</p>
        </section>
        <section>
          <h2 className="mb-3 font-serif text-2xl text-deep-navy">Long-term vision</h2>
          <p className="leading-relaxed text-charcoal/85">To support the growth of evidence-based research practice among Nepali secondary students and contribute carefully documented work to educational research.</p>
        </section>
      </div>
    </div>
  );
}