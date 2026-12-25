import 'server-only';
import { getApp, getApps, initializeApp, cert, applicationDefault, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

export class FirebaseAdminConfigError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'FirebaseAdminConfigError';
    this.code = code;
  }
}

export function normalizePrivateKey(raw: string | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  value = value.replace(/\\n/g, '\n').trim();
  if (
    !value.includes('-----BEGIN PRIVATE KEY-----') ||
    !value.includes('-----END PRIVATE KEY-----')
  ) {
    return null;
  }
  return value;
}

export function getFirebaseAdminApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
  const useAdc = process.env.FIREBASE_ADMIN_USE_APPLICATION_DEFAULT?.trim() === 'true';

  if (useAdc && projectId) {
    return initializeApp({
      credential: applicationDefault(),
      projectId,
    });
  }

  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
  const privateKey = normalizePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);

  if (!projectId || !clientEmail || !process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim()) {
    throw new FirebaseAdminConfigError(
      'FIREBASE_ADMIN_NOT_CONFIGURED',
      'Server database credentials are not configured for this deployment yet.',
    );
  }

  if (!privateKey) {
    throw new FirebaseAdminConfigError(
      'FIREBASE_ADMIN_INVALID_KEY',
      'The server private key format is invalid.',
    );
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
    projectId,
  });
}

export function getAdminFirestore(): Firestore {
  const app = getFirebaseAdminApp();
  const dbId = process.env.FIREBASE_ADMIN_DATABASE_ID?.trim();
  if (dbId && dbId !== '(default)') {
    return getFirestore(app, dbId);
  }
  return getFirestore(app);
}
