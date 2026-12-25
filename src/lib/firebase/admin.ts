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

function getAdminApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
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

  if (process.env.FIREBASE_ADMIN_USE_APPLICATION_DEFAULT === 'true') {
    return initializeApp({
      credential: applicationDefault(),
      projectId,
    });
  }

  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (!clientEmail || !privateKey) {
    throw new ApiError(
      'Firebase Admin credentials are not configured. Set FIREBASE_ADMIN_USE_APPLICATION_DEFAULT=true (recommended) or service account credentials.',
      503,
      'FIREBASE_ADMIN_NOT_CONFIGURED',
    );
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
    projectId,
  });
}

export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

export function getAdminFirestore(): Firestore {
  const app = getAdminApp();
  const databaseId = process.env.FIREBASE_DATABASE_ID?.trim();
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
