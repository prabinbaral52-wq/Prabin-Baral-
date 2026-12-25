import 'server-only';

import type { DecodedIdToken } from 'firebase-admin/auth';
import { getAdminAuth, getAdminEmailAllowlist } from '@/lib/firebase/admin';
import { ApiError, isFirebaseInfraError } from './api';

export const SESSION_COOKIE_NAME = '__session';
export const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

export interface AuthenticatedUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
}

function isGoogleIdentity(token: DecodedIdToken) {
  const firebaseClaims = token.firebase as { sign_in_provider?: string } | undefined;
  return firebaseClaims?.sign_in_provider === 'google.com';
}

function toUser(token: DecodedIdToken): AuthenticatedUser {
  if (!token.email || token.email_verified !== true || !isGoogleIdentity(token)) {
    throw new ApiError('Sign in with a verified Google account to continue.', 401, 'VERIFIED_GOOGLE_ACCOUNT_REQUIRED');
  }
  return {
    uid: token.uid,
    email: token.email.toLowerCase(),
    displayName: typeof token.name === 'string' ? token.name.slice(0, 100) : '',
    photoURL: typeof token.picture === 'string' ? token.picture.slice(0, 2048) : null,
  };
}

export async function verifyGoogleIdToken(idToken: string): Promise<AuthenticatedUser> {
  const auth = getAdminAuth();
  try {
    const token = await auth.verifyIdToken(idToken, true);
    if (Date.now() / 1000 - token.auth_time > 5 * 60) {
      throw new ApiError('Please sign in again to continue.', 401, 'RECENT_SIGN_IN_REQUIRED');
    }
    return toUser(token);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (isFirebaseInfraError(error)) {
      throw new ApiError(
        'Server authentication could not reach Firebase or lacks required IAM permissions.',
        503,
        'SERVICE_UNAVAILABLE',
      );
    }
    throw new ApiError('Your sign-in has expired. Please sign in again.', 401, 'INVALID_ID_TOKEN');
  }
}

export async function verifySessionCookie(sessionCookie: string): Promise<AuthenticatedUser> {
  const auth = getAdminAuth();
  try {
    const token = await auth.verifySessionCookie(sessionCookie, true);
    return toUser(token);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (isFirebaseInfraError(error)) {
      throw new ApiError(
        'Server authentication could not reach Firebase or lacks required IAM permissions.',
        503,
        'SERVICE_UNAVAILABLE',
      );
    }
    throw new ApiError('Your session has expired. Please sign in again.', 401, 'INVALID_SESSION');
  }
}

export function getSessionCookieFromRequest(request: Request) {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const prefix = `${SESSION_COOKIE_NAME}=`;
  const cookie = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix));
  if (!cookie) return null;
  try {
    return decodeURIComponent(cookie.slice(prefix.length));
  } catch {
    return null;
  }
}

export async function requireUserRequest(request: Request) {
  const sessionCookie = getSessionCookieFromRequest(request);
  if (!sessionCookie) {
    throw new ApiError('Sign in to continue.', 401, 'AUTHENTICATION_REQUIRED');
  }
  return verifySessionCookie(sessionCookie);
}

export function requireAdmin(user: AuthenticatedUser): AuthenticatedUser {
  const allowlist = getAdminEmailAllowlist();
  if (!allowlist.size) {
    throw new ApiError('Administrator access is not configured.', 503, 'ADMIN_NOT_CONFIGURED');
  }
  if (!allowlist.has(user.email)) {
    throw new ApiError('You are not authorized to access this resource.', 403, 'FORBIDDEN');
  }
  return user;
}

export async function requireAdminRequest(request: Request) {
  return requireAdmin(await requireUserRequest(request));
}

export async function getAdminPageUser(sessionCookie: string | undefined) {
  if (!sessionCookie) return null;
  try {
    return requireAdmin(await verifySessionCookie(sessionCookie));
  } catch {
    return null;
  }
}

export async function getPageUser(sessionCookie: string | undefined) {
  if (!sessionCookie) return null;
  try {
    return await verifySessionCookie(sessionCookie);
  } catch {
    return null;
  }
}

export type PageUserResult =
  | { status: 'authenticated'; user: AuthenticatedUser }
  | { status: 'unauthenticated' }
  | { status: 'unavailable'; message: string };

export async function getPageUserResult(sessionCookie: string | undefined): Promise<PageUserResult> {
  if (!sessionCookie) return { status: 'unauthenticated' };
  try {
    return { status: 'authenticated', user: await verifySessionCookie(sessionCookie) };
  } catch (error) {
    if ((error instanceof ApiError && error.status === 503) || isFirebaseInfraError(error)) {
      return {
        status: 'unavailable',
        message: error instanceof ApiError
          ? error.message
          : 'Server authentication is temporarily unavailable. Check Firebase Admin configuration and IAM permissions.',
      };
    }
    return { status: 'unauthenticated' };
  }
}

export async function getAdminPageUserResult(sessionCookie: string | undefined): Promise<PageUserResult | { status: 'forbidden' }> {
  const result = await getPageUserResult(sessionCookie);
  if (result.status !== 'authenticated') return result;
  try {
    return { status: 'authenticated', user: requireAdmin(result.user) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 503) {
      return { status: 'unavailable', message: error.message };
    }
    return { status: 'forbidden' };
  }
}
