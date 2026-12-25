import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPage() {
  return (
    <div className="site-container max-w-3xl py-12 sm:py-16">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne-gold">
        Data &amp; ethics
      </p>
      <h1 className="mb-3 font-serif text-4xl text-deep-navy sm:text-5xl">Privacy Policy</h1>
      <p className="mb-8 text-sm text-charcoal/70">Last updated: December 25, 2026</p>

      <div className="space-y-6 text-sm leading-relaxed text-charcoal/90">
        <p>
          Prabin Baral&apos;s research website and the proposed Field Research &amp; Scientific Inquiry Club (FRSIC) respect your privacy. This policy explains what information is collected when you register, submit an inquiry, or apply for membership.
        </p>

        <section className="space-y-2">
          <h2 className="font-serif text-xl text-deep-navy">1. Information We Collect</h2>
          <p>
            When you create an account or submit a form, we collect only the details you provide: your full name, phone number, a salted cryptographic hash of your chosen 4–6 digit PIN (we never store or view your plain PIN), optional email address, and your contact message or membership application responses.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-xl text-deep-navy">2. How We Use Information</h2>
          <p>
            Your information is used strictly to respond to your inquiries (typically via WhatsApp or email), verify your account for application status checks, and review FRSIC membership applications. Application details are not research data and are never published.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-xl text-deep-navy">3. Notifications &amp; Third-Party Services</h2>
          <p>
            Data is stored on Google Cloud Firestore and processed on Vercel server routes. When a new contact inquiry or membership application is submitted, an administrative alert containing your submission details is delivered to the site organizer&apos;s private Telegram chat so the organizer can review it and reply directly via WhatsApp.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-xl text-deep-navy">4. Security &amp; Access Controls</h2>
          <p>
            Direct browser database reads and writes are disabled. Only authenticated server routes can read or update your own application status using an encrypted session cookie, and only the verified organizer can approve or decline applications.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-xl text-deep-navy">5. Data Requests</h2>
          <p>
            To update or delete your account, inquiry, or application record, contact Prabin Baral via the Contact page, WhatsApp (+977 9763332571), or email at prabinbaral52@gmail.com.
          </p>
        </section>
      </div>
    </div>
  );
}
