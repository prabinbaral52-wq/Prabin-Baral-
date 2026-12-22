# Prabin Baral — Personal Research Website

Responsive Next.js personal research website for Prabin Baral and the proposed Field Research & Scientific Inquiry Club (FRSIC). The public profile routes remain server-rendered/static; Firebase is used only by the sign-in, membership, and contact platforms.

## Architecture

- **Public site:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS.
- **Browser authentication:** Firebase Authentication Google provider. Browser Firebase configuration is read only from `NEXT_PUBLIC_FIREBASE_*`.
- **Server authentication and data:** Next.js Node.js route handlers verify Firebase ID tokens and HTTP-only Firebase session cookies with Firebase Admin, then access Cloud Firestore.
- **Administrator authorization:** every protected server request checks a verified Google email against the server-only `ADMIN_EMAIL_ALLOWLIST`. No role is read from the browser or a user profile. Custom admin claims are not used. Admin SDK calls bypass Firestore Rules, so each privileged route performs its own server authorization.
- **Local integration tests:** Firebase Authentication and Firestore Emulator Suite plus `@firebase/rules-unit-testing` and Vitest.
- **Hosting:** Vercel is a supported target but is not configured or verified by this repository.

## Routes

| Route | Purpose | Access |
| --- | --- | --- |
| `/`, `/about`, `/frsic`, `/projects`, `/resources`, `/updates`, `/contact` | Existing public pages | Public |
| `/membership` | Membership information and privacy notice | Public |
| `/membership/apply` | Application form | Verified Google session required to submit |
| `/membership/status` | The signed-in applicant's own status | Verified Google session |
| `/member` | Approved membership confirmation | Verified Google session and server-confirmed approval |
| `/admin` | Search, application and contact message counts/details, review actions | Verified Google session whose email is on the server allowlist |
| `/api/auth/session` | Create/revoke an HTTP-only session cookie and check session state | Same-origin POST/DELETE; session verification for GET |
| `/api/membership/applications` | Submit/read the current user's application | Verified session |
| `/api/membership/member` | Read current user's approved membership | Verified session and approved membership |
| `/api/admin/applications` | Application counts/search | Verified administrator |
| `/api/admin/applications/{referenceId}/review` | Review a single application | Verified administrator, same-origin POST |
| `/api/contact` | Submit a public contact inquiry | Same-origin POST, no authentication required |
| `/api/admin/contact` | Contact message counts/search | Verified administrator |
| `/api/admin/contact/{referenceId}/review` | Change contact message status | Verified administrator, same-origin POST |

Unauthenticated or non-allowlisted users cannot render `/admin` or retrieve its data. The API independently authorizes every request; hiding links or client UI is not a security boundary.

## Firebase data model

All account ownership is keyed by Firebase Authentication UID.

| Collection | Purpose |
| --- | --- |
| `users/{uid}` | Minimal Google profile and sign-in timestamps. No role field. |
| `applications/{referenceId}` | Applicant UID, verified sign-in email, application fields, status, and review timestamps/UID. |
| `members/{uid}` | Server-created only after an administrator approves the application. |
| `contactMessages/{referenceId}` | Public contact inquiries: name, normalized email, category, subject, message, status, privacy acknowledgement, timestamps, and reviewer identity. Client access is denied. |
| `adminSettings/{settingId}` | Reserved for future server-only settings; no client access. |
| `auditLogs/{logId}` | Server-created administrator action and contact submission records. |
| `applicationControls/{uid}` | Server-only pointer to the user's current application; prevents concurrent duplicate active submissions. |
| `rateLimits/{hashedKey}` | Server-only shared Firestore counters for authenticated session creation, applications, contact submissions (by IP and email), and review actions. Keys are hashes, not raw email or IP addresses. |

Application states are `Submitted`, `Under Review`, `Approved`, and `Declined`. A server transaction updates the application, creates/removes the member record as appropriate, and writes an audit entry. Approved or declined applications are terminal in this release; a declined user may submit a new application after the per-account cooldown. Application search covers name, school/college, verified email, and reference ID. The dashboard loads counts for all records and the newest 100 applications; each search field returns up to 50 prefix matches.

Contact message states are `New`, `Reviewed`, and `Archived`. Allowed transitions are New → Reviewed, New → Archived, and Reviewed → Archived. Archived messages accept no further changes. Contact search covers name, email, subject, and category.

## Security behavior

- Google sign-in produces a Firebase ID token. The server verifies its signature/revocation state, Google provider, verified email, and recent authentication before issuing a five-day HTTP-only, `SameSite=Lax` session cookie.
- Mutating session, application, review, and contact requests require a same-origin `Origin` header. JSON bodies are streamed with size limits (16 KiB for applications; 12 KiB for contact; smaller for session/review).
- The server derives applicant UID and email from the verified session; neither is accepted from submitted form data.
- Application and contact data are schema-validated with strict Zod schemas. The server generates reference IDs.
- Firestore Rules permit verified applicants to read only their own application/profile and approved member record. **All browser writes are denied**, including administrator writes; privileged changes use Admin SDK only behind server authorization. The `contactMessages` collection has no client read or write access.
- Rate limiting uses atomic Firestore transactions shared across server instances: 10 verified session-cookie issuances per UID per 10 minutes, 3 application submissions per UID per 24 hours, 120 administrator review attempts per UID per hour, 5 contact submissions per trusted IP per hour (when a trusted IP is available), and 3 contact submissions per email per 24 hours. IP rate limiting prefers Vercel's `x-vercel-forwarded-for` header and only falls back to `x-forwarded-for` when `VERCEL=1`. This does not stop determined abuse; Firebase Auth abuse protections and production monitoring remain necessary.
- No citizenship IDs, home addresses, passwords, phone numbers, student IDs, or document uploads are collected.
- The application and contact messages are used only for membership review or inquiry handling, not research or publication. They are not consent to participate in research. This platform does not collect research data or implement a research-consent workflow; separate parent/guardian permission and age-appropriate student assent must be designed and obtained before any future research participation or publication involving minors.
- No email provider is configured. `src/lib/server/notifications.ts` defines a server-only interface only; it is not called and sends nothing.

`firestore.rules` is configured in `firebase.json`. Firebase Admin bypasses these rules; server authorization checks are therefore mandatory. `adminSettings`, `auditLogs`, `contactMessages`, and `rateLimits` remain inaccessible from browser SDKs. Emulator tests are the required check before deploying rules.

## Environment variables

Copy `.env.example` to `.env.local` for local work. It contains placeholders, not working credentials.

| Variable | Use | Exposure |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web app config | Browser-safe Firebase identifier |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase web app config | Browser |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase web app config | Browser |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web app config | Browser |
| `FIREBASE_ADMIN_PROJECT_ID` | Server Admin SDK project | Server only |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | Service account identity for local/server credentials | Server only |
| `FIREBASE_ADMIN_PRIVATE_KEY` | Service account private key; preserve/translate escaped newlines | Server secret |
| `FIREBASE_ADMIN_USE_APPLICATION_DEFAULT` | Opt into a hosting-provided Google workload identity instead of a key | Server only |
| `ADMIN_EMAIL_ALLOWLIST` | Comma-separated explicitly authorized Google emails | Server only; use verified accounts |
| `NEXT_PUBLIC_SITE_URL` | Existing canonical URL and sitemap origin | Browser/public URL |

Never put service-account fields or the administrator allowlist in a `NEXT_PUBLIC_*` variable or commit real secrets. In production, remove emulator host variables and use Vercel's encrypted environment settings or a supported Google workload identity. No administrator email, production Firebase project, or deployment is configured by this change.

## Create a Firebase development project

1. Create a dedicated Firebase project for development; do not use production for local tests.
2. Register a Web App and copy its API key, auth domain, project ID, and app ID into `.env.local`.
3. In Firebase Console, enable **Authentication → Google** and create a Cloud Firestore database. Add the exact verified administrator Google email to `ADMIN_EMAIL_ALLOWLIST`.
4. Configure server-only Firebase Admin credentials locally (or use Google Application Default Credentials and set `FIREBASE_ADMIN_USE_APPLICATION_DEFAULT=true`). Keep the service-account key outside the repository.
5. To use the emulators, use the demo project ID and local-only settings in a separate `.env.local`:

   ```dotenv
   NEXT_PUBLIC_FIREBASE_API_KEY=fake-api-key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-frsic-membership.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-frsic-membership
   NEXT_PUBLIC_FIREBASE_APP_ID=demo-frsic-membership-test-app
   FIREBASE_ADMIN_PROJECT_ID=demo-frsic-membership
   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
   FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
   ADMIN_EMAIL_ALLOWLIST=admin@example.test
   ```

   Start `npm run emulators` in one terminal and `npm run dev` in another. Emulator host variables must be present in the Next.js server process. The emulator test command sets its own demo project and emulator hosts.
6. To deploy, configure real project settings and server secrets in the hosting environment, deploy `firestore.rules`, then run the test suite against the Emulator Suite before enabling the application. Do not deploy from this branch without reviewing the target project and credentials.

## Development and validation

```bash
npm install
npm run dev
npm run lint
npm run test
npm run test:emulator
npm run build
npm audit
```

`npm run test` executes schema-validation unit tests. `npm run test:emulator` starts Auth and Firestore emulators, then runs tests for unauthenticated denial, owner-only reads, cross-applicant denial, client write denial (including forged claims), expired/revoked sessions, server validation, duplicate/rate-limited submissions, self-approval denial, non-admin dashboard denial, and authorized administrator approval/audit/member creation.

## Production deployment checklist

This checklist prepares the application for a future production deployment. It does not mean production has been configured, deployed, or verified.

### 1. Pre-deployment review

- [ ] Confirm the intended production Firebase project and Vercel project with the project owner.
- [ ] Review the current authentication, authorization, Firestore rules, and API protections.
- [ ] Confirm the institution-approved privacy contact, data retention period, and deletion procedure before accepting real membership applications or contact messages.
- [ ] Keep development, emulator, preview, and production environments separate.

### 2. Vercel configuration

- [ ] Import the correct GitHub repository into Vercel.
- [ ] Confirm Next.js is detected as the framework.
- [ ] Use the repository's standard install and build commands; do not add a custom build command without a demonstrated requirement.
- [ ] Configure production environment variables using Vercel's encrypted environment settings.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the verified production URL.
- [ ] Never expose Firebase Admin credentials or the administrator allowlist through `NEXT_PUBLIC_*` variables.
- [ ] Do not configure emulator host variables in production.

### 3. Firebase production configuration

- [ ] Confirm the production Firebase project and registered Web App.
- [ ] Enable Google Authentication and configure authorized domains.
- [ ] Create and verify the production Firestore database.
- [ ] Configure Firebase Admin using a supported workload identity or securely stored server-side credentials.
- [ ] Set the exact verified administrator email in `ADMIN_EMAIL_ALLOWLIST`.
- [ ] Review Firestore rules and required indexes against the production project before deployment.
- [ ] Run the emulator test suite before deploying rules.

### 4. Deployment verification

- [ ] Confirm the intended Git commit and successful CI checks.
- [ ] Deploy first to a controlled preview or staging environment where possible.
- [ ] Verify public pages, assets, sitemap, and robots routes.
- [ ] Verify Google sign-in, verified-email enforcement, session creation, and logout.
- [ ] Verify an applicant can access only their own application.
- [ ] Verify an unauthorized account cannot access administrator routes.
- [ ] Verify an authorized administrator can review applications and contact messages and that audit entries are recorded.
- [ ] Verify public contact form submission, rate limiting, and admin visibility of messages.
- [ ] Check server logs for unexpected errors without recording secrets or unnecessary personal data.
- [ ] Confirm rate limiting and monitoring are appropriate for the expected traffic.

### 5. Rollback and launch decision

- [ ] Document how to return to the last known-good Vercel deployment.
- [ ] Document who is authorized to manage Firebase configuration and production access.
- [ ] Keep a record of the deployed application commit and Firestore rules version.
- [ ] Do not accept real membership applications or contact messages until privacy, security, and operational checks are approved.
- [ ] Record unresolved issues and obtain explicit owner/institutional approval before public launch.

## Status and limitations

- Public pages and SEO routes from PR #1 are preserved.
- Google sign-in, session-cookie verification, server-side email allowlisting, Firestore-backed application storage/status, server review/member approval, admin dashboard counts/search, audit entries, Firestore rules, and emulator tests are implemented in code.
- The contact system (public form, server-side validation and storage, IP+email rate limiting, admin panel, status transitions, and audit logging) is implemented in code.
- Local validation: Firebase Authentication and Firestore Emulator Suite tests passed **15/15 locally in Termux** after Java was installed. This does not establish that GitHub Actions or production has passed. Contact-specific emulator tests have not yet been added.
- Firebase project, Google provider, administrator email, production Admin credentials, and Vercel configuration remain to be supplied by the owner. Authentication, membership, and contact will not work against a real project until configured.
- Email notifications are not configured or sent. The server-side interface is preparatory only.
- No independent guardian-consent workflow exists because no research-participation or publication feature is implemented. Membership application acknowledgement and contact privacy acknowledgement are not research consent. Future research involving minors requires an appropriate permission and assent process.
- Firebase Rules are not deployed to any project. Vercel deployment, production smoke testing, rate-limit load testing, and accessibility/browser testing have not been verified.
- Production launch requires reviewing the Firebase project and administrator identity, configuring production-only environment variables, deploying and verifying Firestore rules and indexes, and completing authenticated and unauthenticated smoke tests.
- Data retention, deletion procedures, and the responsible privacy contact still require an explicit owner/institutional decision before collecting real membership applications or contact messages.
