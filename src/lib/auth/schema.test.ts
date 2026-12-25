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

  it('validates forgot-pin and 6-digit reset-pin requests', async () => {
    const { ForgotPinInputSchema, ResetPinInputSchema } = await import('./schema');
    expect(ForgotPinInputSchema.safeParse({ phone: '9841234567' }).success).toBe(true);
    expect(ForgotPinInputSchema.safeParse({ phone: 'bad' }).success).toBe(false);
    expect(
      ResetPinInputSchema.safeParse({
        phone: '9841234567',
        code: '123456',
        newPin: '4321',
      }).success,
    ).toBe(true);
    expect(
      ResetPinInputSchema.safeParse({
        phone: '9841234567',
        code: '1234',
        newPin: '4321',
      }).success,
    ).toBe(false);
  });
});
