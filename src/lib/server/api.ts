import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function privateJson(body: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set('Cache-Control', 'private, no-store');
  return NextResponse.json(body, { ...init, headers });
}

export function isFirebaseInfraError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { code?: unknown; message?: unknown };
  const code = typeof candidate.code === 'string' || typeof candidate.code === 'number'
    ? String(candidate.code)
    : '';
  const message = typeof candidate.message === 'string' ? candidate.message : '';

  return (
    code === '7' ||
    code === 'PERMISSION_DENIED' ||
    code === 'UNAVAILABLE' ||
    code === 'FIREBASE_ADMIN_NOT_CONFIGURED' ||
    code === 'auth/insufficient-permission' ||
    code === 'auth/invalid-credential' ||
    code === 'auth/project-not-found' ||
    code === 'auth/internal-error' ||
    /permission[_ ]denied|insufficient permission|could not load the default credentials|unable to detect a project id|firebase admin|failed to parse private key|invalid pem|service account object|credential implementation|private_key|database .* does not exist/i.test(message)
  );
}

export function apiErrorResponse(error: unknown, context: string) {
  if (error instanceof ApiError) {
    const headers = new Headers();
    if ('retryAfterSeconds' in error && typeof error.retryAfterSeconds === 'number') {
      headers.set('Retry-After', String(error.retryAfterSeconds));
    }
    return privateJson(
      { error: error.message, code: error.code },
      { status: error.status, headers },
    );
  }

  if (error instanceof ZodError) {
    return privateJson(
      {
        error: 'Please check the submitted information and try again.',
        code: 'INVALID_INPUT',
      },
      { status: 400 },
    );
  }

  if (isFirebaseInfraError(error)) {
    console.error(`[api:${context}] Firebase infrastructure/configuration error`, error);
    return privateJson(
      {
        error: 'Firebase server access is not configured or lacks the required permissions for this deployment.',
        code: 'SERVICE_UNAVAILABLE',
      },
      { status: 503 },
    );
  }

  console.error(`[api:${context}] Request failed`, error);
  return privateJson(
    { error: 'The request could not be completed. Please try again later.', code: 'INTERNAL_ERROR' },
    { status: 500 },
  );
}

export async function readJsonBody(request: Request, maxBytes = 16_384): Promise<unknown> {
  const declaredLength = request.headers.get('content-length');
  if (declaredLength && Number(declaredLength) > maxBytes) {
    throw new ApiError('The request is too large.', 413, 'REQUEST_TOO_LARGE');
  }
  if (!request.body) {
    throw new ApiError('A request body is required.', 400, 'INVALID_BODY');
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBytes) {
      await reader.cancel();
      throw new ApiError('The request is too large.', 413, 'REQUEST_TOO_LARGE');
    }
    chunks.push(value);
  }

  try {
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new ApiError('The request body must be valid JSON.', 400, 'INVALID_BODY');
  }
}

function firstHeaderValue(value: string | null): string | null {
  if (!value) return null;
  const first = value.split(',')[0]?.trim();
  return first || null;
}

function safeOriginFromHost(protocol: string, host: string): string | null {
  if (protocol !== 'http' && protocol !== 'https') return null;
  try {
    return new URL(`${protocol}://${host}`).origin;
  } catch {
    return null;
  }
}

export function isHttpsRequest(request: Request): boolean {
  const forwardedProto = firstHeaderValue(request.headers.get('x-forwarded-proto'))?.toLowerCase();
  if (forwardedProto === 'https') return true;
  if (forwardedProto === 'http') return false;
  try {
    if (new URL(request.url).protocol === 'https:') return true;
  } catch {
    // Ignore invalid request.url and fall back to NODE_ENV check.
  }
  return process.env.NODE_ENV === 'production';
}

export function getEffectiveOrigin(request: Request): string | null {
  const forwardedHost = firstHeaderValue(request.headers.get('x-forwarded-host'));
  const host = firstHeaderValue(request.headers.get('host'));
  const forwardedProto = firstHeaderValue(request.headers.get('x-forwarded-proto'))?.toLowerCase();

  let fallbackProto = 'http';
  try {
    fallbackProto = new URL(request.url).protocol.replace(':', '').toLowerCase();
  } catch {
    fallbackProto = 'http';
  }

  if (forwardedHost) {
    const proto = forwardedProto === 'http' || forwardedProto === 'https' ? forwardedProto : 'https';
    return safeOriginFromHost(proto, forwardedHost);
  }

  if (host) {
    const proto = forwardedProto === 'http' || forwardedProto === 'https' ? forwardedProto : fallbackProto;
    return safeOriginFromHost(proto, host);
  }

  try {
    return new URL(request.url).origin;
  } catch {
    return null;
  }
}

export function requireSameOrigin(request: Request) {
  const originHeader = request.headers.get('origin');
  let requestOrigin: string | null = null;
  try {
    requestOrigin = originHeader ? new URL(originHeader).origin : null;
  } catch {
    requestOrigin = null;
  }

  const allowedOrigins = new Set<string>();
  const effectiveOrigin = getEffectiveOrigin(request);
  if (effectiveOrigin) allowedOrigins.add(effectiveOrigin);

  try {
    allowedOrigins.add(new URL(request.url).origin);
  } catch {
    // Ignore malformed request URL.
  }

  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredSiteUrl) {
    try {
      allowedOrigins.add(new URL(configuredSiteUrl).origin);
    } catch {
      // Ignore malformed NEXT_PUBLIC_SITE_URL.
    }
  }

  if (!requestOrigin || !allowedOrigins.has(requestOrigin)) {
    throw new ApiError('This request could not be verified.', 403, 'ORIGIN_NOT_ALLOWED');
  }
}

export function getSessionCookieOptions(request: Request, maxAgeSeconds: number) {
  const secure = isHttpsRequest(request);
  if (secure) {
    return {
      httpOnly: true,
      secure: true,
      sameSite: 'none' as const,
      partitioned: true,
      path: '/',
      maxAge: maxAgeSeconds,
    };
  }
  return {
    httpOnly: true,
    secure: false,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeSeconds,
  };
}
