# Security Specification — Server-Authoritative Zero-Trust Firestore Model

## 1. Data Invariants
1. **Zero Client Reads or Writes**: All collections (`users`, `applicationControls`, `applications`, `members`, `contactMessages`, `auditLogs`, `rateLimits`) deny all browser client `read`, `create`, `update`, and `delete` operations unconditionally (`if false;`).
2. **Server-Side Authentication & PII Isolation**:
   - Browser clients authenticate via `/api/auth/register` and `/api/auth/login` using Phone Number + Name + 4–6 digit PIN.
   - PINs are salted and hashed with `crypto.scryptSync` and verified via `crypto.timingSafeEqual`. `pinHash` is never serialized to clients.
   - Sessions use HMAC-SHA256 signed `HttpOnly` `__session` cookies (`SameSite=None; Secure; Partitioned` over HTTPS) and same-origin checks on state-changing requests.
3. **Server-Authoritative Approvals & Terminal State Locking**:
   - Only `/api/telegram/webhook` (authenticated via `X-Telegram-Bot-Api-Secret-Token` with `timingSafeEqual` AND exact `ADMIN_TELEGRAM_CHAT_ID` match) can transition `Submitted` applications to `Approved` or `Declined`.
   - Once an application reaches `Approved` or `Declined`, further webhook transitions are rejected (terminal state lock).
4. **Abuse & Brute-Force Mitigation**:
   - Per-IP and per-phone rate limiting stored in `rateLimits/{keyHash}` inside Firestore transactions.
   - Hidden honeypot field drops automated spam without polluting Firestore or Telegram.

## 2. Attack Payloads (All Must Fail)
1. Browser SDK attempts `get`, `list`, `create`, `update`, or `delete` on `/users`, `/applications`, `/members`, `/contactMessages`, `/applicationControls`, `/auditLogs`, or `/rateLimits` -> `PERMISSION_DENIED`.
2. Unauthenticated client requests `GET/POST /api/membership/applications` or `GET /api/membership/member` -> `401 Unauthorized`.
3. Client passes forged `fullName`, `phone`, or `status: 'Approved'` inside application payload -> rejected by strict Zod schema and overwritten from verified server session.
4. Attacker brute-forces PIN on `/api/auth/login` -> blocked after 5 failures per phone / 25 per IP (`429 Too Many Requests`).
5. Attacker posts forged callback to `/api/telegram/webhook` without valid `X-Telegram-Bot-Api-Secret-Token` -> `401 Unauthorized`.
6. Unlisted Telegram chat ID triggers a callback even with a leaked message -> rejected via `ADMIN_TELEGRAM_CHAT_ID` check.
7. Attacker attempts cross-site POST to `/api/auth/*`, `/api/contact`, or `/api/membership/*` -> `403 Forbidden Origin`.
8. Second submission for an already-applied phone account -> `409 Conflict`.
