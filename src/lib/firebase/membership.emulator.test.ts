import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteApp, initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  GoogleAuthProvider,
  inMemoryPersistence,
  initializeAuth,
  signInWithCredential,
  signOut,
  type Auth,
} from 'firebase/auth';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { readFile } from 'node:fs/promises';
import { getAdminAuth, getAdminFirestore } from './admin';
import { POST as createSession } from '../../app/api/auth/session/route';
import {
  GET as getAdminApplications,
} from '../../app/api/admin/applications/route';
import {
  POST as reviewApplicationRoute,
} from '../../app/api/admin/applications/[referenceId]/review/route';
import {
  GET as getOwnApplicationRoute,
  POST as submitApplicationRoute,
} from '../../app/api/membership/applications/route';
import { GET as getMemberRoute } from '../../app/api/membership/member/route';
import { getAdminPageUser, SESSION_COOKIE_NAME } from '../server/auth';

const projectId = 'demo-frsic-membership';
const emulatorUrl = 'http://127.0.0.1:9099';
const auths: Auth[] = [];
const apps: ReturnType<typeof initializeApp>[] = [];
let rulesEnvironment: RulesTestEnvironment;
let sequence = 0;

process.env.FIREBASE_ADMIN_PROJECT_ID = projectId;
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
process.env.ADMIN_EMAIL_ALLOWLIST = 'admin@example.test';

interface TestAccount {
  uid: string;
  email: string;
  auth: Auth;
  idToken: string;
  sessionCookie: string;
}

function nextUid(prefix: string) {
  sequence += 1;
  return `${prefix}-${sequence}`;
}

function extractSessionCookie(setCookieHeader: string): string {
  const pair = setCookieHeader.split(';')[0]?.trim() ?? '';
  const prefix = `${SESSION_COOKIE_NAME}=`;
  if (!pair.startsWith(prefix)) {
    throw new Error(`Session cookie was not issued as ${SESSION_COOKIE_NAME}.`);
  }
  try {
    return decodeURIComponent(pair.slice(prefix.length));
  } catch {
    throw new Error('Session cookie value could not be decoded.');
  }
}

async function createGoogleAccount(email: string, prefix = 'applicant'): Promise<TestAccount> {
  const uid = nextUid(prefix);
  const adminAuth = getAdminAuth();
  // Client-only Google sign-in in the Auth emulator is accepted for token
  // verification, but it does not create a durable account that Admin
  // management APIs (revokeRefreshTokens, setCustomUserClaims, getUser)
  // can see. Register the account in the same emulator project first.
  try {
    await adminAuth.getUser(uid);
  } catch {
    await adminAuth.createUser({
      uid,
      email,
      emailVerified: true,
      displayName: `Test ${prefix}`,
    });
  }

  const app = initializeApp(
    {
      apiKey: 'fake-api-key',
      authDomain: `${projectId}.firebaseapp.com`,
      projectId,
      appId: `test-${uid}`,
    },
    `client-${uid}`,
  );
  apps.push(app);
  const auth = initializeAuth(app, { persistence: inMemoryPersistence });
  auths.push(auth);
  connectAuthEmulator(auth, emulatorUrl, { disableWarnings: true });

  const credential = GoogleAuthProvider.credential(JSON.stringify({
    sub: uid,
    email,
    email_verified: true,
    name: `Test ${prefix}`,
  }));
  const credentialResult = await signInWithCredential(auth, credential);
  if (credentialResult.user.uid !== uid) {
    throw new Error(`Google emulator sign-in used ${credentialResult.user.uid} instead of registered uid ${uid}.`);
  }
  const registered = await adminAuth.getUser(uid);
  if (registered.email?.toLowerCase() !== email.toLowerCase()) {
    throw new Error(`Admin-visible user email mismatch for ${uid}.`);
  }

  const idToken = await credentialResult.user.getIdToken(true);
  const response = await createSession(
    new Request('http://localhost:3000/api/auth/session', {
      method: 'POST',
      headers: {
        origin: 'http://localhost:3000',
        'content-type': 'application/json',
        'x-forwarded-for': `198.51.100.${(sequence % 200) + 1}`,
      },
      body: JSON.stringify({ idToken }),
    }),
  );
  const setCookie = response.headers.get('set-cookie');
  if (!response.ok || !setCookie) {
    throw new Error(`Test sign-in failed (${response.status}): ${await response.text()}`);
  }
  return {
    uid,
    email,
    auth,
    idToken,
    sessionCookie: extractSessionCookie(setCookie),
  };
}

function apiRequest(
  path: string,
  method: 'GET' | 'POST',
  cookie?: string,
  body?: unknown,
  address = '198.51.100.220',
) {
  const headers = new Headers({
    origin: 'http://localhost:3000',
    'x-forwarded-for': address,
  });
  if (cookie) headers.set('cookie', `${SESSION_COOKIE_NAME}=${cookie}`);
  if (body !== undefined) headers.set('content-type', 'application/json');
  return new Request(`http://localhost:3000${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

const validApplication = {
  fullName: 'Sample Applicant',
  academicLevel: 'Grade 11',
  school: 'Sample College',
  researchInterests: 'Scientific inquiry in secondary education',
  skills: 'Note taking and observation',
  motivation: 'I would like to learn careful and ethical research methods.',
  availability: 'Two afternoons per week',
  privacyNoticeAcknowledged: true,
};

async function applyAs(account: TestAccount, address?: string) {
  return submitApplicationRoute(
    apiRequest('/api/membership/applications', 'POST', account.sessionCookie, validApplication, address),
  );
}

beforeAll(async () => {
  const rules = await readFile(new URL('../../../firestore.rules', import.meta.url), 'utf8');
  rulesEnvironment = await initializeTestEnvironment({
    projectId,
    firestore: { rules },
  });
});

beforeEach(async () => {
  await rulesEnvironment.clearFirestore();
});

afterAll(async () => {
  await rulesEnvironment.cleanup();
  await Promise.all(auths.map((auth) => signOut(auth).catch(() => undefined)));
  await Promise.all(apps.map((app) => deleteApp(app).catch(() => undefined)));
});

describe('FRSIC Firebase membership and authorization', () => {
  it('denies unauthenticated Firestore reads', async () => {
    await rulesEnvironment.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), 'applications', 'FRSIC-test'), {
        applicantUid: 'owner',
        status: 'Submitted',
      });
    });

    await expect(
      rulesEnvironment.unauthenticatedContext().firestore()
        .doc('applications/FRSIC-test').get(),
    ).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it("allows an applicant to read their own application, but not another applicant's", async () => {
    await rulesEnvironment.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), 'applications', 'FRSIC-owner'), {
        applicantUid: 'owner',
        status: 'Submitted',
      });
    });

    const owner = rulesEnvironment.authenticatedContext('owner', {
      email_verified: true,
    }).firestore();
    const other = rulesEnvironment.authenticatedContext('other', {
      email_verified: true,
    }).firestore();
    await expect(owner.doc('applications/FRSIC-owner').get()).resolves.toMatchObject({ exists: true });
    await expect(other.doc('applications/FRSIC-owner').get()).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it('denies applicants and forged admin claims all direct application status writes', async () => {
    await rulesEnvironment.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), 'applications', 'FRSIC-locked'), {
        applicantUid: 'owner',
        status: 'Submitted',
      });
      await setDoc(doc(context.firestore(), 'users', 'owner'), {
        email: 'owner@example.test',
      });
    });
    const applicant = rulesEnvironment.authenticatedContext('owner', {
      email_verified: true,
    }).firestore();
    const forgedAdmin = rulesEnvironment.authenticatedContext('attacker', {
      email_verified: true,
      admin: true,
    }).firestore();
    await expect(updateDoc(doc(applicant, 'applications/FRSIC-locked'), { status: 'Approved' }))
      .rejects.toMatchObject({ code: 'permission-denied' });
    await expect(forgedAdmin.doc('applications/FRSIC-locked').get())
      .rejects.toMatchObject({ code: 'permission-denied' });
    await expect(setDoc(doc(forgedAdmin, 'members/attacker'), { status: 'Approved' }))
      .rejects.toMatchObject({ code: 'permission-denied' });
    await expect(updateDoc(doc(applicant, 'users/owner'), { role: 'admin' }))
      .rejects.toMatchObject({ code: 'permission-denied' });
  });

  it('rejects unauthenticated application access', async () => {
    const response = await getOwnApplicationRoute(
      apiRequest('/api/membership/applications', 'GET'),
    );
    expect(response.status).toBe(401);
  });

  it('rate limits session creation for a verified identity using shared Firestore state', async () => {
    const account = await createGoogleAccount('session-limit@example.test');
    let response: Response | undefined;
    for (let attempt = 0; attempt < 11; attempt += 1) {
      response = await createSession(
        new Request('http://localhost:3000/api/auth/session', {
          method: 'POST',
          headers: {
            origin: 'http://localhost:3000',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ idToken: account.idToken }),
        }),
      );
    }
    expect(response?.status).toBe(429);
    expect(response?.headers.get('retry-after')).toBeTruthy();
  });

  it('rejects an unverified Google account during server-side sign-in', async () => {
    const uid = nextUid('unverified');
    const app = initializeApp(
      {
        apiKey: 'fake-api-key',
        authDomain: `${projectId}.firebaseapp.com`,
        projectId,
        appId: `test-${uid}`,
      },
      `client-${uid}`,
    );
    apps.push(app);
    const auth = initializeAuth(app, { persistence: inMemoryPersistence });
    auths.push(auth);
    connectAuthEmulator(auth, emulatorUrl, { disableWarnings: true });
    const result = await signInWithCredential(
      auth,
      GoogleAuthProvider.credential(JSON.stringify({
        sub: uid,
        email: `${uid}@example.test`,
        email_verified: false,
      })),
    );
    const response = await createSession(
      new Request('http://localhost:3000/api/auth/session', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ idToken: await result.user.getIdToken(true) }),
      }),
    );
    expect(response.status).toBe(401);
  });

  it('rejects a revoked session instead of treating it as an active login', async () => {
    const account = await createGoogleAccount('revoked@example.test');
    // Auth emulator records tokensValidAfterTime at second resolution, and the
    // Admin SDK rejects a session only when iat < tokensValidAfterTime.
    // Revoking in the same second as cookie issuance leaves the cookie valid.
    // Cross a second boundary before revocation so the check is deterministic.
    const issuedAt = Math.floor(Date.now() / 1000);
    while (Math.floor(Date.now() / 1000) <= issuedAt) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    await getAdminAuth().revokeRefreshTokens(account.uid);
    const response = await getOwnApplicationRoute(
      apiRequest('/api/membership/applications', 'GET', account.sessionCookie),
    );
    expect(response.status).toBe(401);
    expect((await response.json()).code).toBe('INVALID_SESSION');
  });

  it('rejects invalid application data on the server', async () => {
    const applicant = await createGoogleAccount('invalid@example.test');
    const response = await submitApplicationRoute(
      apiRequest('/api/membership/applications', 'POST', applicant.sessionCookie, {
        ...validApplication,
        fullName: ' ',
        privacyNoticeAcknowledged: false,
        secretField: 'not-allowed',
      }),
    );
    expect(response.status).toBe(400);
    expect((await response.json()).code).toBe('INVALID_INPUT');
    expect((await getAdminFirestore().collection('applications').get()).empty).toBe(true);
  });

  it('creates a private application with a reference ID and blocks duplicate active applications', async () => {
    const applicant = await createGoogleAccount('applicant@example.test');
    const response = await applyAs(applicant);
    expect(response.status).toBe(201);
    const { application } = await response.json();
    expect(application.referenceId).toMatch(/^FRSIC-[0-9]{4}-[A-F0-9]{10}$/);
    expect(application.status).toBe('Submitted');

    const duplicate = await applyAs(applicant);
    expect(duplicate.status).toBe(409);

    const ownStatus = await getOwnApplicationRoute(
      apiRequest('/api/membership/applications', 'GET', applicant.sessionCookie),
    );
    expect(ownStatus.status).toBe(200);
    expect((await ownStatus.json()).application.referenceId).toBe(application.referenceId);
  });

  it('does not allow an applicant to approve themselves through the administrator API', async () => {
    const applicant = await createGoogleAccount('self-approve@example.test');
    const submission = await applyAs(applicant);
    const { application } = await submission.json();
    const response = await reviewApplicationRoute(
      apiRequest(
        `/api/admin/applications/${application.referenceId}/review`,
        'POST',
        applicant.sessionCookie,
        { status: 'Approved' },
      ),
      { params: Promise.resolve({ referenceId: application.referenceId }) },
    );
    expect(response.status).toBe(403);

    const membership = await getMemberRoute(
      apiRequest('/api/membership/member', 'GET', applicant.sessionCookie),
    );
    expect(membership.status).toBe(403);
  });

  it('rate limits repeated application submissions through shared Firestore state', async () => {
    const applicant = await createGoogleAccount('limited@example.test');
    const address = '198.51.100.231';
    const first = await applyAs(applicant, address);
    expect(first.status).toBe(201);

    await applyAs(applicant, address);
    await applyAs(applicant, address);
    const limited = await applyAs(applicant, address);
    expect(limited.status).toBe(429);
    expect(limited.headers.get('retry-after')).toBeTruthy();
  });

  it('denies dashboard access to a non-allowlisted user even with a forged admin claim', async () => {
    const ordinary = await createGoogleAccount('ordinary@example.test');
    await getAdminAuth().setCustomUserClaims(ordinary.uid, { admin: true });
    await signOut(ordinary.auth);
    const refreshed = await signInWithCredential(
      ordinary.auth,
      GoogleAuthProvider.credential(JSON.stringify({
        sub: ordinary.uid,
        email: ordinary.email,
        email_verified: true,
        name: 'Test ordinary',
      })),
    );
    const freshToken = await refreshed.user.getIdToken(true);
    const decoded = await getAdminAuth().verifyIdToken(freshToken, true);
    expect(decoded.admin).toBe(true);
    const newSession = await createSession(
      new Request('http://localhost:3000/api/auth/session', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'content-type': 'application/json',
          'x-forwarded-for': '198.51.100.232',
        },
        body: JSON.stringify({ idToken: freshToken }),
      }),
    );
    const setCookie = newSession.headers.get('set-cookie');
    expect(setCookie).toBeTruthy();
    const cookie = extractSessionCookie(setCookie!);
    const response = await getAdminApplications(
      apiRequest('/api/admin/applications', 'GET', cookie),
    );
    expect(response.status).toBe(403);
    await expect(getAdminPageUser(cookie)).resolves.toBeNull();
  });

  it('allows an allowlisted verified administrator to review, create membership, and audit the action', async () => {
    const applicant = await createGoogleAccount('member@example.test');
    const submission = await applyAs(applicant);
    const { application } = await submission.json();
    const admin = await createGoogleAccount('admin@example.test', 'admin');
    await expect(getAdminPageUser(admin.sessionCookie)).resolves.toMatchObject({ uid: admin.uid });
    const review = await reviewApplicationRoute(
      apiRequest(
        `/api/admin/applications/${application.referenceId}/review`,
        'POST',
        admin.sessionCookie,
        { status: 'Approved' },
      ),
      { params: Promise.resolve({ referenceId: application.referenceId }) },
    );
    expect(review.status).toBe(200);

    const memberResponse = await getMemberRoute(
      apiRequest('/api/membership/member', 'GET', applicant.sessionCookie),
    );
    expect(memberResponse.status).toBe(200);
    expect((await memberResponse.json()).membership.status).toBe('Approved');

    const audit = await getAdminFirestore().collection('auditLogs')
      .where('applicationReferenceId', '==', application.referenceId)
      .get();
    expect(audit.size).toBe(1);
    expect(audit.docs[0].data().actorUid).toBe(admin.uid);

    const applicantWrite = await rulesEnvironment.authenticatedContext(applicant.uid, {
      email_verified: true,
    }).firestore().doc(`applications/${application.referenceId}`).get();
    expect(applicantWrite.data()?.status).toBe('Approved');
  });

  it('denies member access until an approved membership exists', async () => {
    const applicant = await createGoogleAccount('not-yet-member@example.test');
    const response = await getMemberRoute(
      apiRequest('/api/membership/member', 'GET', applicant.sessionCookie),
    );
    expect(response.status).toBe(403);
  });

  it('requires same-origin requests for sign-in session creation', async () => {
    const response = await createSession(
      new Request('http://localhost:3000/api/auth/session', {
        method: 'POST',
        headers: {
          origin: 'https://attacker.invalid',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ idToken: 'not-a-token' }),
      }),
    );
    expect(response.status).toBe(403);
    expect((await response.json()).code).toBe('ORIGIN_NOT_ALLOWED');
  });
});
