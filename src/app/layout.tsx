import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Prabin Baral | Student Researcher',
    template: '%s | Prabin Baral',
  },
  description: 'Personal research website of Prabin Baral, Student Researcher at Vinayak Siddha College, Nepal. Central initiative: Field Research & Scientific Inquiry Club (FRSIC).',
  keywords: ['Prabin Baral', 'FRSIC', 'Field Research', 'Scientific Inquiry', 'Nepal', 'Student Researcher'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-champagne-gold/30 bg-warm-white/95 backdrop-blur sticky top-0 z-50">
          <nav className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <a href="/" className="text-xl font-serif font-semibold text-deep-navy">
              Prabin Baral
            </a>
            <div className="hidden md:flex gap-6 text-sm font-medium">
              <a href="/about" className="hover:text-champagne-gold transition-colors">About</a>
              <a href="/frsic" className="hover:text-champagne-gold transition-colors">FRSIC</a>
              <a href="/projects" className="hover:text-champagne-gold transition-colors">Projects</a>
              <a href="/resources" className="hover:text-champagne-gold transition-colors">Resources</a>
              <a href="/updates" className="hover:text-champagne-gold transition-colors">Updates</a>
              <a href="/contact" className="hover:text-champagne-gold transition-colors">Contact</a>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-champagne-gold/30 bg-ivory mt-auto">
          <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-charcoal/80">
            <p>&copy; {new Date().getFullYear()} Prabin Baral. Student Researcher. All rights reserved.</p>
            <p className="mt-1">Field Research & Scientific Inquiry Club (FRSIC) — Proposed initiative at Vinayak Siddha College, Nepal.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}