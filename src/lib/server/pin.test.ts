import { describe, expect, it } from 'vitest';
import { hashPin, isValidPinFormat, verifyPin } from './pin';

describe('PIN hashing and verification', () => {
  it('validates 4 to 6 digit numeric PINs only', () => {
    expect(isValidPinFormat('1234')).toBe(true);
    expect(isValidPinFormat('123456')).toBe(true);
    expect(isValidPinFormat('123')).toBe(false);
    expect(isValidPinFormat('1234567')).toBe(false);
    expect(isValidPinFormat('12ab')).toBe(false);
  });

  it('hashes with salted scrypt and verifies only matching PIN', () => {
    const h1 = hashPin('2580');
    const h2 = hashPin('2580');
    expect(h1).not.toBe(h2);
    expect(verifyPin('2580', h1)).toBe(true);
    expect(verifyPin('0000', h1)).toBe(false);
    expect(verifyPin('2580', 'invalid-format')).toBe(false);
  });
});
