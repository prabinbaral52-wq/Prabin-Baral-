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

export function requireSameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  let matches = false;
  try {
    matches = Boolean(origin) && new URL(origin!).origin === new URL(request.url).origin;
  } catch {
    matches = false;
  }
  if (!matches) {
    throw new ApiError('This request could not be verified.', 403, 'ORIGIN_NOT_ALLOWED');
  }
}
