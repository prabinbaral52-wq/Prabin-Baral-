'use client';

import type { Auth } from 'firebase/auth';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  auth?: Auth,
): never {
  const currentUser = auth?.currentUser ?? null;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  const serialized = JSON.stringify(errInfo);
  console.error('Firestore Error: ', serialized);
  throw new Error(serialized);
}

export function readableFirestoreError(error: unknown, fallback: string): string {
  if (!(error instanceof Error)) return fallback;
  const raw = error.message;
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    const inner = typeof parsed.error === 'string' ? parsed.error.toLowerCase() : '';
    if (inner.includes('missing or insufficient permissions') || inner.includes('permission-denied')) {
      return 'You do not have permission to perform this action.';
    }
    if (inner.includes('offline') || inner.includes('unavailable')) {
      return 'The database could not be reached. Please check your connection and try again.';
    }
    if (inner.includes('invalid') || inner.includes('failed-precondition')) {
      return fallback;
    }
    return fallback;
  } catch {
    return raw || fallback;
  }
}
