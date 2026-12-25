import { describe, expect, it } from 'vitest';
import { createSessionToken, requireSameOrigin, verifySessionToken } from './session';

describe('signed session tokens and origin checks', () => {
  it('creates and verifies valid session tokens', () => {
    const token = createSessionToken({
      userId: 'u_9779763332571',
      phone: '+9779763332571',
      fullName: 'Prabin Baral',
    });
    const verified = verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe('u_9779763332571');
    expect(verified?.fullName).toBe('Prabin Baral');
  });

  it('rejects tampered or expired session tokens', () => {
    const token = createSessionToken({
      userId: 'u_9779763332571',
      phone: '+9779763332571',
      fullName: 'Prabin Baral',
    });
    const [payload, sig] = token.split('.');
    const tampered = `${payload}.${sig.slice(0, -1)}${sig.endsWith('a') ? 'b' : 'a'}`;
    expect(verifySessionToken(tampered)).toBeNull();

    const expired = createSessionToken(
      { userId: 'u_1', phone: '+9779800000000', fullName: 'Test' },
      -10,
    );
    expect(verifySessionToken(expired)).toBeNull();
  });

  it('verifies same-origin requests against host and x-forwarded-host', () => {
    const okReq = new Request('https://prabin-baral.vercel.app/api/auth/login', {
      method: 'POST',
      headers: {
        origin: 'https://prabin-baral.vercel.app',
        'x-forwarded-host': 'prabin-baral.vercel.app',
      },
    });
    expect(requireSameOrigin(okReq)).toBe(true);

    const badReq = new Request('https://prabin-baral.vercel.app/api/auth/login', {
      method: 'POST',
      headers: {
        origin: 'https://evil.example',
        host: 'prabin-baral.vercel.app',
      },
    });
    expect(requireSameOrigin(badReq)).toBe(false);
  });
});
