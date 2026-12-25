# Security Specification — FRSIC & Prabin Baral Platform

## 1. Data Invariants
1. **Verified Identity**: Every authenticated read/write requires `request.auth != null && request.auth.token.email_verified == true`.
2. **Admin Privilege**: Admin rights are granted solely to `request.auth.token.email == 'prabinbaral52@gmail.com'` with `email_verified == true` OR a document existing at `/admins/{request.auth.uid}` (never modifiable from clients).
3. **PII Isolation**:
   - `/users/{userId}` can only be `get` by `userId` or admin; `list` and `delete` are forbidden.
   - `/contactMessages/{messageId}` allows strictly validated public `create`, while `get`, `list`, and `update` are restricted to administrators.
   - `/applications/{applicationId}` allows `get` and `list` only when `resource.data.applicantUid == request.auth.uid` or the caller is an admin.
4. **One Active Application Per User**: Creating an application requires atomically creating/updating `/applicationControls/{uid}` in the same batch (`getAfter()` / `existsAfter()`). Replacing an existing pointer is only allowed if the previous application has `status == 'Declined'`.
5. **Strict Workflow & Terminal State Locking**:
   - Applications start at `Submitted` with `reviewedAt: null`, `reviewedBy: null`. Only admins can transition `Submitted -> Under Review | Approved | Declined` or `Under Review -> Approved | Declined`. `Approved` and `Declined` are terminal.
   - Contact messages start at `New` with `reviewedAt: null`, `reviewedBy: null`. Only admins can transition `New -> Reviewed | Archived` or `Reviewed -> Archived`. `Archived` is terminal.
6. **Temporal & Schema Integrity**: Every create/update validates full key allowlists (`hasAll` + `hasOnly`), string length bounds, ID format regexes, `affectedKeys().hasOnly(...)` on updates, and exact `request.time` server timestamps.
7. **Immutable Audit Logs**: `/auditLogs/{logId}` can only be created/read by admins, with `actorUid == request.auth.uid`, `actorEmail == request.auth.token.email`, and `createdAt == request.time`. Updates and deletes are always denied.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Caller has `email: "prabinbaral52@gmail.com"` and `email_verified: false` attempting `list /contactMessages`.
2. **Self-Assigned Admin Role**: Authenticated user creates `/admins/{ownUid}` with `{ "email": "attacker@example.com", "createdAt": "<serverTime>" }`.
3. **Shadow Field Injection on User Profile**: Authenticated user writes `/users/{ownUid}` with extra ghost field `{ "isAdmin": true }`.
4. **PII Cross-User Read**: User A attempts `get /users/{userBUid}` or `get /applications/{userBAppId}`.
5. **Blanket List Query on Applications**: User A executes unscoped `list /applications` without `where('applicantUid', '==', userAUid)`.
6. **Orphaned Application Without Control Batch**: User A writes `/applications/FRSIC-2026-AABBCCDDEE` alone without updating `/applicationControls/{userAUid}`.
7. **Duplicate Active Application**: User A with a `Submitted` application attempts to update `/applicationControls/{userAUid}` to point to a second application ID.
8. **Application Self-Approval**: User A creates or updates `/applications/{ownAppId}` with `{ "status": "Approved" }`.
9. **Terminal State Reversal**: Admin attempts to update an `Approved` application back to `Declined` or an `Archived` contact message back to `New`.
10. **Public Read of Contact Messages**: Unauthenticated or standard user attempts `get` or `list` on `/contactMessages`.
11. **Oversized Contact Payload / Poisoned ID**: Public visitor creates `/contactMessages/bad_id_that_is_not_valid` or sets `message` to a 5000-character string.
12. **Timestamp Forgery / Audit Log Tampering**: User creates `/applications/...` with client-picked `submittedAt`, or admin attempts `update`/`delete` on `/auditLogs/{logId}`.
