import 'server-only';

import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import type { App } from 'firebase-admin/app';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';
import { ApiError } from '@/lib/server/api';

function stripQuotes(value: string | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizePrivateKey(raw: string | undefined): string {
  return stripQuotes(raw)
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    .trim();
}

function getAdminApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const projectId = stripQuotes(process.env.FIREBASE_ADMIN_PROJECT_ID);
  if (!projectId) {
    throw new ApiError(
      'Firebase Admin project is not configured. Set FIREBASE_ADMIN_PROJECT_ID in server environment variables.',
      503,
      'FIREBASE_ADMIN_NOT_CONFIGURED',
    );
  }

  const firestoreEmulator = process.env.FIRESTORE_EMULATOR_HOST;
  const authEmulator = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  if (firestoreEmulator || authEmulator) {
    if (!firestoreEmulator || !authEmulator) {
      throw new ApiError(
        'Both Firebase Auth and Firestore emulators must be configured together.',
        503,
        'FIREBASE_ADMIN_NOT_CONFIGURED',
      );
    }
    return initializeApp({ projectId });
  }

  if (stripQuotes(process.env.FIREBASE_ADMIN_USE_APPLICATION_DEFAULT).toLowerCase() === 'true') {
    return initializeApp({
      credential: applicationDefault(),
      projectId,
    });
  }

  const clientEmail = stripQuotes(process.env.FIREBASE_ADMIN_CLIENT_EMAIL);
  const privateKey = normalizePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);
  if (!clientEmail || !privateKey) {
    throw new ApiError(
      'Firebase Admin credentials are not configured. Set FIREBASE_ADMIN_USE_APPLICATION_DEFAULT=true or valid service account credentials.',
      503,
      'FIREBASE_ADMIN_NOT_CONFIGURED',
    );
  }

  if (!privateKey.includes('BEGIN') || !privateKey.includes('PRIVATE KEY')) {
    throw new ApiError(
      'FIREBASE_ADMIN_PRIVATE_KEY is not a valid PEM private key. Check the server environment variable formatting.',
      503,
      'FIREBASE_ADMIN_INVALID_KEY',
    );
  }

  try {
    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });
  } catch {
    throw new ApiError(
      'Firebase Admin service account credentials could not be parsed. Verify FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, and FIREBASE_ADMIN_PRIVATE_KEY.',
      503,
      'FIREBASE_ADMIN_INVALID_CREDENTIAL',
    );
  }
}

export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

export function getAdminFirestore(): Firestore {
  const app = getAdminApp();
  const databaseId = stripQuotes(process.env.FIREBASE_DATABASE_ID);
  return databaseId && databaseId !== '(default)'
    ? getFirestore(app, databaseId)
    : getFirestore(app);
}

export function getAdminEmailAllowlist(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAIL_ALLOWLIST ?? '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}
