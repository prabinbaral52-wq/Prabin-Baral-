import { describe, expect, it } from 'vitest';
import { ContactInputSchema, ContactReviewInputSchema } from './schema';

const validContact = {
  name: '  A Person  ',
  email: 'person@example.com',
  category: 'General' as const,
  subject: 'Question about FRSIC',
  message: 'I would like to learn more about the proposed club.',
  privacyAcknowledged: true,
};

describe('contact request validation', () => {
  it('trims fields and accepts valid input', () => {
    const result = ContactInputSchema.parse(validContact);
    expect(result.name).toBe('A Person');
    expect(result.email).toBe('person@example.com');
  });

  it('rejects missing privacy acknowledgement and unknown fields', () => {
    expect(ContactInputSchema.safeParse({
      ...validContact,
      privacyAcknowledged: false,
    }).success).toBe(false);
    expect(ContactInputSchema.safeParse({
      ...validContact,
      phone: 'unnecessary',
    }).success).toBe(false);
  });

  it('rejects invalid category, short message, and oversized values', () => {
    expect(ContactInputSchema.safeParse({
      ...validContact,
      category: 'Invalid',
    }).success).toBe(false);
    expect(ContactInputSchema.safeParse({
      ...validContact,
      message: 'short',
    }).success).toBe(false);
    expect(ContactInputSchema.safeParse({
      ...validContact,
      message: 'x'.repeat(4001),
    }).success).toBe(false);
  });

  it('accepts only valid review statuses', () => {
    expect(ContactReviewInputSchema.safeParse({ status: 'Reviewed' }).success).toBe(true);
    expect(ContactReviewInputSchema.safeParse({ status: 'Archived' }).success).toBe(true);
    expect(ContactReviewInputSchema.safeParse({ status: 'New' }).success).toBe(false);
    expect(ContactReviewInputSchema.safeParse({ status: 'Reviewed', extra: true }).success).toBe(false);
  });
});
