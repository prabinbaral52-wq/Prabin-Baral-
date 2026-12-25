import 'server-only';
import { NextResponse } from 'next/server';
import { FirebaseAdminConfigError } from '@/lib/firebase/admin';

export function jsonOk(data: Record<string, unknown>, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { 'cache-control': 'no-store' },
  });
}

export function jsonError(message: string, status = 400, code?: string) {
  return NextResponse.json(
    { error: message, ...(code ? { code } : {}) },
    { status, headers: { 'cache-control': 'no-store' } },
  );
}

export function isFirebaseInfraError(error: unknown): boolean {
  if (error instanceof FirebaseAdminConfigError) return true;
  if (typeof error === 'object' && error && 'code' in error) {
    const code = String((error as { code?: unknown }).code);
    if (
      code === '7' ||
      code === 'PERMISSION_DENIED' ||
      code === 'UNAUTHENTICATED' ||
      code === '16' ||
      code === 'FAILED_PRECONDITION'
    ) {
      return true;
    }
  }
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return (
    message.includes('permission_denied') ||
    message.includes('could not load the default credentials') ||
    message.includes('default credentials')
  );
}

export function handleRouteError(error: unknown, fallbackMessage: string) {
  if (error instanceof FirebaseAdminConfigError) {
    return jsonError(error.message, 503, error.code);
  }
  if (isFirebaseInfraError(error)) {
    return jsonError(
      'Database service is not connected for this deployment yet.',
      503,
      'FIREBASE_UNAVAILABLE',
    );
  }
  console.error('[api] Route error', error);
  return jsonError(fallbackMessage, 500, 'INTERNAL_ERROR');
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  return (forwarded || realIp || 'unknown').slice(0, 64);
}
