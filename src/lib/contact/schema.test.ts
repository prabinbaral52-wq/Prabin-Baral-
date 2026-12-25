import { describe, expect, it } from 'vitest';
import { ContactInputSchema } from './schema';

const validContact = {
  name: '  A Person  ',
  phone: '9841234567',
  email: '',
  category: 'General' as const,
  subject: 'Question about FRSIC',
  message: 'I would like to learn more about the proposed club.',
  privacyAcknowledged: true as const,
};

describe('contact request validation', () => {
  it('trims fields and accepts valid input with optional email omitted or empty', () => {
    const result = ContactInputSchema.parse(validContact);
    expect(result.name).toBe('A Person');
    expect(result.phone).toBe('9841234567');
    expect(result.email).toBe('');
  });

  it('rejects missing privacy acknowledgement, invalid phone, and unknown fields', () => {
    expect(
      ContactInputSchema.safeParse({
        ...validContact,
        privacyAcknowledged: false,
      }).success,
    ).toBe(false);

    expect(
      ContactInputSchema.safeParse({
        ...validContact,
        phone: 'invalid',
      }).success,
    ).toBe(false);

    expect(
      ContactInputSchema.safeParse({
        ...validContact,
        extraField: 'nope',
      }).success,
    ).toBe(false);
  });

  it('rejects invalid category, short message, and oversized values', () => {
    expect(
      ContactInputSchema.safeParse({
        ...validContact,
        category: 'Invalid',
      }).success,
    ).toBe(false);

    expect(
      ContactInputSchema.safeParse({
        ...validContact,
        message: 'short',
      }).success,
    ).toBe(false);

    expect(
      ContactInputSchema.safeParse({
        ...validContact,
        message: 'x'.repeat(4001),
      }).success,
    ).toBe(false);
  });
});
