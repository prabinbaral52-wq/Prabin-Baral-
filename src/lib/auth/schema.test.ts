import { describe, expect, it } from 'vitest';
import { LoginInputSchema, RegisterInputSchema } from './schema';

describe('auth schema validation', () => {
  it('accepts valid Nepal phone registration with 4-6 digit PIN', () => {
    const parsed = RegisterInputSchema.parse({
      fullName: '  Prabin Baral  ',
      phone: '9763332571',
      pin: '2571',
    });
    expect(parsed.fullName).toBe('Prabin Baral');
    expect(parsed.pin).toBe('2571');
  });

  it('rejects invalid phones and non-numeric or short PINs', () => {
    expect(
      RegisterInputSchema.safeParse({
        fullName: 'Student Name',
        phone: '12345',
        pin: '1234',
      }).success,
    ).toBe(false);

    expect(
      RegisterInputSchema.safeParse({
        fullName: 'Student Name',
        phone: '9841234567',
        pin: '12ab',
      }).success,
    ).toBe(false);

    expect(
      LoginInputSchema.safeParse({
        phone: '9841234567',
        pin: '123',
      }).success,
    ).toBe(false);
  });

  it('rejects unexpected fields', () => {
    expect(
      LoginInputSchema.safeParse({
        phone: '9841234567',
        pin: '1234',
        isAdmin: true,
      }).success,
    ).toBe(false);
  });
});
