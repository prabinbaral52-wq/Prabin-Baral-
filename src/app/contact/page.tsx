export const metadata = {
  title: 'Contact',
};

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif text-deep-navy mb-8">Contact</h1>
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-serif mb-4">Inquiries</h2>
          <ul className="space-y-2 text-sm">
            <li><strong>General:</strong> Open for questions about the proposed FRSIC initiative.</li>
            <li><strong>Student:</strong> Interest in membership or research participation.</li>
            <li><strong>Collaboration:</strong> Research collaboration proposals.</li>
            <li><strong>Institutional:</strong> Partnership discussions (proposed).</li>
          </ul>
        </div>
        <div className="card">
          <p className="text-sm text-charcoal/80 mb-4">Contact form coming in the next stage. For now, inquiries can be directed through institutional channels at Vinayak Siddha College.</p>
          <p className="text-xs text-charcoal/60">Email integration and secure form will be added with membership system.</p>
        </div>
      </div>
    </div>
  );
}