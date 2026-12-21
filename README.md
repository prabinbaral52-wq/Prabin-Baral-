# Prabin Baral — Personal Research Website

A responsive academic profile for Prabin Baral, Student Researcher affiliated with Vinayak Siddha College, Nepal. Its central initiative, the Field Research & Scientific Inquiry Club (FRSIC), is explicitly presented as proposed and not formally approved.

## Architecture

- **Public application:** Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS; public pages render on the server.
- **Private workflows (planned):** Firebase Authentication for Google identity, Firebase Admin SDK on trusted server routes, and Cloud Firestore with custom-claim authorization plus restrictive Firestore Rules.
- **Notifications (planned):** server-side email provider; credentials must never be exposed to browser code.
- **Hosting (planned):** Vercel. Canonical host and sitemap URLs come from `NEXT_PUBLIC_SITE_URL`.

### Current folder structure

```text
src/app/
  about/page.tsx
  contact/page.tsx
  frsic/page.tsx
  projects/page.tsx
  resources/page.tsx
  updates/page.tsx
  layout.tsx
  page.tsx
  robots.ts
  sitemap.ts
firestore.rules
```

## Data model for the planned private platform

All user-owned records use the Firebase Authentication UID as the user identity; never use a typed email as proof of identity or authorization.

| Collection | Intended document identity and purpose |
| --- | --- |
| `users/{uid}` | Account profile fields only; users may read their own profile. |
| `applications/{applicationId}` | Applicant UID, limited application details, status (`Submitted`, `Under Review`, `Approved`, `Declined`), review metadata. Private to applicant and authorized administrators. |
| `members/{uid}` | Approved membership and account state; created only after an administrator approves. |
| `projects/{projectId}` | Research project description, status, team, documentation, verified outcomes. |
| `resources/{resourceId}` | Resource content and citation/permission metadata. |
| `announcements/{announcementId}` | Public updates and publication status. |
| `inquiries/{inquiryId}` | Inquiry category, contact details, status, and response tracking. |
| `adminSettings/{settingId}` | Server-maintained administrative configuration; no client writes. |
| `auditLogs/{logId}` | Server-generated administrator-action records; no client writes. |

`firestore.rules` is a restrictive starting ruleset, not a substitute for server authorization. Admin SDK calls bypass Firestore Rules, so every future server route must verify the Firebase ID token, verified email, and server-controlled administrator allowlist before privileged actions. The `admin` custom claim must only be granted by a trusted server process after verifying the configured Google account. Deploy rules alongside backend implementation and test them in the Firebase Emulator before enabling data access.

## Environment configuration for future backend work

No Firebase or email integration is currently wired into the application. Before implementing those features, configure and validate:

- Public Firebase web configuration (`NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID` and any enabled storage fields).
- Server-only Firebase Admin credentials (`FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY` or the hosting platform's supported service identity).
- A server-side administrator allowlist containing the explicitly verified Google email address; do not use client-submitted email or roles.
- Server-only mail provider credentials, sender identity, and administrator notification recipient.
- `NEXT_PUBLIC_SITE_URL` with the deployed HTTPS origin for canonical metadata and sitemap generation.

Do not commit real credentials. Use local environment files excluded by `.gitignore` and Vercel environment settings for deployment.

## Run locally

```bash
npm install
npm run dev
```

## Development status and roadmap

1. **Public design and responsive pages — implemented:** home, about, FRSIC, projects, resources, updates, and contact-information routes; responsive navigation; keyboard focus treatment; reduced-motion support; person structured data; robots and sitemap routes.
2. **Profile and FRSIC content — implemented:** proposed/confirmed distinctions, ethical research language, and no fabricated qualifications or outcomes.
3. **Project and resource management — not implemented:** current directory pages are editorial/static; no administrator publishing tools exist.
4. **Firebase Authentication — not implemented.**
5. **Membership applications and tracking — not implemented.**
6. **Administrator dashboard and account management — not implemented.**
7. **Email notifications and inquiry processing — not implemented.**
8. **Security testing and deployment — pending:** Firestore rules have not been emulator-tested; no production Firebase project or Vercel configuration was supplied.
9. **SEO/performance — partially implemented:** page metadata, Open Graph, Person JSON-LD, `robots.txt`, and `sitemap.xml` are provided. Set `NEXT_PUBLIC_SITE_URL` before deployment. An FRSIC Organization schema is intentionally omitted because formal approval/establishment is unconfirmed.

The public contact page does not display a form because a verified destination and secure submission backend are not configured. Likewise, this site does not accept membership applications or claim membership status.
