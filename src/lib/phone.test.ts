import { describe, expect, it } from 'vitest';
import { buildWhatsAppUrl, normalizePhoneNumber } from './phone';

describe('phone normalization and WhatsApp URLs', () => {
  it('normalizes 10-digit Nepali mobile numbers to +977 E.164', () => {
    expect(normalizePhoneNumber('9763332571')).toEqual({
      e164: '+9779763332571',
      digits: '9779763332571',
      userId: 'u_9779763332571',
    });
    expect(normalizePhoneNumber('09841234567')).toEqual({
      e164: '+9779841234567',
      digits: '9779841234567',
      userId: 'u_9779841234567',
    });
    expect(normalizePhoneNumber('+977 976-333-2571')).toEqual({
      e164: '+9779763332571',
      digits: '9779763332571',
      userId: 'u_9779763332571',
    });
  });

  it('accepts international E.164 numbers and rejects invalid inputs', () => {
    expect(normalizePhoneNumber('+1 415 555 2671')?.e164).toBe('+14155552671');
    expect(normalizePhoneNumber('12345')).toBeNull();
    expect(normalizePhoneNumber('not-a-phone')).toBeNull();
    expect(normalizePhoneNumber('')).toBeNull();
  });

  it('builds safe https://wa.me URLs without javascript injection', () => {
    const url = buildWhatsAppUrl('9763332571', 'Hello Prabin!');
    expect(url).toBe('https://wa.me/9779763332571?text=Hello%20Prabin!');
    expect(buildWhatsAppUrl('invalid')).toBeNull();
  });
});
