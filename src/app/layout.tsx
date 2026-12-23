import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthProvider } from '@/components/auth/auth-provider';
import { AuthControl } from '@/components/auth/auth-control';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Prabin Baral | Student Researcher',
    template: '%s | Prabin Baral',
  },
  description: 'Personal research website of Prabin Baral, Student Researcher at Vinayak Siddha College, Nepal. Central initiative: Field Research & Scientific Inquiry Club (FRSIC).',
  keywords: ['Prabin Baral', 'FRSIC', 'Field Research', 'Scientific Inquiry', 'Nepal', 'Student Researcher'],
  verification: {
    google: 'AkWFhKO8NNx2KNsdbq3cZ8vHiil-09H9JeAZxvJ3R4o',
  },
  openGraph: {
    title: 'Prabin Baral | Student Researcher',
    description: 'Exploring field research and scientific inquiry through the proposed FRSIC initiative.',
    type: 'website',
    locale: 'en_NP',
  },
  twitter: {
    card: 'summary',
    title: 'Prabin Baral | Student Researcher',
    description: 'Exploring field research and scientific inquiry through the proposed FRSIC initiative.',
  },
  ...(process.env.NEXT_PUBLIC_SITE_URL
    ? { alternates: { canonical: process.env.NEXT_PUBLIC_SITE_URL } }
    : {}),
};

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/frsic', label: 'FRSIC' },
  { href: '/projects', label: 'Projects' },
  { href: '/resources', label: 'Resources' },
  { href: '/updates', label: 'Updates' },
  { href: '/contact', label: 'Contact' },
  { href: '/membership', label: 'Membership' },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Prabin Baral',
    jobTitle: 'Student Researcher',
    affiliation: {
      '@type': 'EducationalOrganization',
      name: 'Vinayak Siddha College',
      address: { '@type': 'PostalAddress', addressCountry: 'NP' },
    },
    description: 'Student researcher exploring field research and scientific inquiry in Nepal.',
  };

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
          />
          <header className="sticky top-0 z-50 border-b border-champagne-gold/30 bg-warm-white/95 backdrop-blur">
            <nav aria-label="Main navigation" className="site-container flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/" className="w-fit font-serif text-xl font-semibold text-deep-navy">
                Prabin Baral
              </Link>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
                {navigation.map((item) => (
                  <Link key={item.href} href={item.href} className="nav-link">
                  {item.label}
                  </Link>
                ))}
              </div>
              <AuthControl />
            </nav>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t border-champagne-gold/30 bg-ivory mt-auto">
            <div className="site-container py-8 text-sm text-charcoal/80">
              <p>&copy; {new Date().getFullYear()} Prabin Baral · Student Researcher</p>
              <p className="mt-2">Field Research & Scientific Inquiry Club (FRSIC) is a proposed initiative. Formal approval and advisory arrangements are not confirmed.</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}