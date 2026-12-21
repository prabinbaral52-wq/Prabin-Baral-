import { z } from 'zod';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminAuth, getAdminFirestore } from '@/lib/firebase/admin';
import { apiErrorResponse, privateJson, readJsonBody, requireSameOrigin } from '@/lib/server/api';
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_MS,
  requireUserRequest,
  verifyGoogleIdToken,
} from '@/lib/server/auth';
import { consumeRateLimit } from '@/lib/server/rate-limit';
import { getMembership } from '@/lib/membership/service';

export const runtime = 'nodejs';

const SessionInputSchema = z.object({
  idToken: z.string().min(20).max(8192),
}).strict();

export async function GET(request: Request) {
  try {
    const user = await requireUserRequest(request);
    const [membership] = await Promise.all([
      getMembership(getAdminFirestore(), user.uid),
    ]);
    return privateJson({
      user,
      administrator: (process.env.ADMIN_EMAIL_ALLOWLIST ?? '')
        .split(',')
        .map((email) => email.trim().toLowerCase())
        .includes(user.email),
      member: Boolean(membership),
    });
  } catch (error) {
    return apiErrorResponse(error, 'auth-session-read');
  }
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = SessionInputSchema.parse(await readJsonBody(request, 10_000));
    const firestore = getAdminFirestore();
    const user = await verifyGoogleIdToken(body.idToken);
    await consumeRateLimit(firestore, 'session', user.uid, 10, 10 * 60 * 1000);
    const userRef = firestore.collection('users').doc(user.uid);
    await firestore.runTransaction(async (transaction) => {
      const existing = await transaction.get(userRef);
      transaction.set(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        ...(existing.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
        lastSignedInAt: FieldValue.serverTimestamp(),
      }, { merge: true });
    });

    const sessionCookie = await getAdminAuth().createSessionCookie(body.idToken, {
      expiresIn: SESSION_DURATION_MS,
    });
    const response = privateJson({ user });
    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_DURATION_MS / 1000,
    });
    return response;
  } catch (error) {
    return apiErrorResponse(error, 'auth-session');
  }
}

export async function DELETE(request: Request) {
  try {
    requireSameOrigin(request);
    const response = privateJson({ signedOut: true });
    response.cookies.set(SESSION_COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return apiErrorResponse(error, 'auth-session-delete');
  }
}
