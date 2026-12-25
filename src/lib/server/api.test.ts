import { describe, expect, it } from 'vitest';
import {
  ApiError,
  apiErrorResponse,
  getSessionCookieOptions,
  isFirebaseInfraError,
  requireSameOrigin,
} from './api';

describe('server API auth & proxy helpers', () => {
  it('accepts same-origin requests matching request.url', () => {
    const request = new Request('http://localhost:3000/api/auth/session', {
      method: 'POST',
      headers: { origin: 'http://localhost:3000' },
    });
    expect(() => requireSameOrigin(request)).not.toThrow();
  });

  it('accepts reverse-proxied requests matching x-forwarded-host and x-forwarded-proto', () => {
    const request = new Request('http://0.0.0.0:3000/api/auth/session', {
      method: 'POST',
      headers: {
        origin: 'https://ais-dev-example.asia-east1.run.app',
        'x-forwarded-host': 'ais-dev-example.asia-east1.run.app',
        'x-forwarded-proto': 'https',
      },
    });
    expect(() => requireSameOrigin(request)).not.toThrow();
  });

  it('accepts reverse-proxied requests matching host header', () => {
    const request = new Request('http://127.0.0.1:3000/api/auth/session', {
      method: 'POST',
      headers: {
        origin: 'https://preview.example.com',
        host: 'preview.example.com',
        'x-forwarded-proto': 'https',
      },
    });
    expect(() => requireSameOrigin(request)).not.toThrow();
  });

  it('rejects cross-origin requests even behind a proxy', () => {
    const request = new Request('http://localhost:3000/api/auth/session', {
      method: 'POST',
      headers: {
        origin: 'https://attacker.invalid',
        'x-forwarded-host': 'ais-dev-example.asia-east1.run.app',
        'x-forwarded-proto': 'https',
      },
    });
    expect(() => requireSameOrigin(request)).toThrowError(ApiError);
  });

  it('uses SameSite=None; Secure; Partitioned for HTTPS requests', () => {
    const request = new Request('http://localhost:3000/api/auth/session', {
      headers: { 'x-forwarded-proto': 'https' },
    });
    expect(getSessionCookieOptions(request, 3600)).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      partitioned: true,
      path: '/',
      maxAge: 3600,
    });
  });

  it('uses SameSite=Lax without Secure for plain HTTP localhost requests', () => {
    const request = new Request('http://localhost:3000/api/auth/session');
    expect(getSessionCookieOptions(request, 3600)).toEqual({
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 3600,
    });
  });

  it('classifies Firebase IAM/config errors as 503 SERVICE_UNAVAILABLE', async () => {
    const err = Object.assign(new Error('7 PERMISSION_DENIED: Missing or insufficient permissions.'), { code: 7 });
    expect(isFirebaseInfraError(err)).toBe(true);

    const response = apiErrorResponse(err, 'test');
    expect(response.status).toBe(503);
    const body = (await response.json()) as { code: string };
    expect(body.code).toBe('SERVICE_UNAVAILABLE');
  });
});
