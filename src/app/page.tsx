import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <section className="grid md:grid-cols-2 gap-12 items-center mb-16">
        <div>
          <p className="text-champagne-gold font-medium mb-2">Student Researcher</p>
          <h1 className="text-4xl md:text-5xl font-serif font-semibold text-deep-navy mb-6">
            Prabin Baral
          </h1>
          <p className="text-lg text-charcoal/90 mb-6 leading-relaxed">
            Exploring field research and scientific inquiry through the proposed Field Research & Scientific Inquiry Club (FRSIC) at Vinayak Siddha College, Nepal.
          </p>
          <p className="mb-8 text-charcoal/80">
            Focused on developing research competencies among secondary students and advancing evidence-based scientific practice.
          </p>
          <div className="flex gap-4">
            <a href="/frsic" className="btn-primary">Explore FRSIC</a>
            <a href="/about" className="btn-secondary">About Me</a>
          </div>
        </div>
        <div className="flex justify-center">
          <div className="relative w-72 h-72 rounded-full overflow-hidden border-4 border-champagne-gold/40 shadow-lg">
            <Image
              src="https://avatars.githubusercontent.com/u/311973983?v=4"
              alt="Prabin Baral"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section className="card mb-12">
        <h2 className="text-2xl font-serif text-deep-navy mb-4">Field Research & Scientific Inquiry Club (FRSIC)</h2>
        <p className="text-charcoal/90 mb-4">
          A proposed student-led initiative dedicated to fostering scientific inquiry, field research skills, and collaborative investigation among secondary school students in Nepal.
        </p>
        <p className="text-sm text-charcoal/70 italic">
          Status: Proposed. Institutional affiliation with Vinayak Siddha College is noted; formal approval and structure are under development.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-serif text-deep-navy mb-6">Research Overview</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card">
            <h3 className="font-semibold text-deep-navy mb-2">Flagship Inquiry</h3>
            <p className="text-sm">From Curriculum to Classroom: Investigating the Development of Scientific Inquiry and Research Competencies in Nepal's Secondary Schools.</p>
          </div>
          <div className="card">
            <h3 className="font-semibold text-deep-navy mb-2">Approach</h3>
            <p className="text-sm">Evidence-based field research, student-led inquiry, and collaborative documentation of scientific practice.</p>
          </div>
          <div className="card">
            <h3 className="font-semibold text-deep-navy mb-2">Focus Areas</h3>
            <p className="text-sm">Secondary education research methods, inquiry-based learning, and ethical scientific investigation.</p>
          </div>
        </div>
      </section>
    </div>
  );
}