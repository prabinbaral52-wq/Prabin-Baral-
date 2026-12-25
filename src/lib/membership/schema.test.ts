import { describe, expect, it } from 'vitest';
import { ApplicationInputSchema, ReviewInputSchema } from './schema';

const validApplication = {
  academicLevel: 'Grade 11',
  school: 'Vinayak Siddha College',
  researchInterests: 'Scientific inquiry',
  skills: '',
  motivation: 'I want to learn research methods.',
  availability: 'Two afternoons per week',
  privacyNoticeAcknowledged: true as const,
};

describe('membership request validation', () => {
  it('trims fields and accepts valid application data', () => {
    const result = ApplicationInputSchema.parse({
      ...validApplication,
      school: '  Vinayak Siddha College  ',
    });
    expect(result.school).toBe('Vinayak Siddha College');
  });

  it('rejects missing privacy acknowledgement and spoofed identity/status fields', () => {
    expect(
      ApplicationInputSchema.safeParse({
        ...validApplication,
        privacyNoticeAcknowledged: false,
      }).success,
    ).toBe(false);

    expect(
      ApplicationInputSchema.safeParse({
        ...validApplication,
        fullName: 'Spoofed Name',
      }).success,
    ).toBe(false);

    expect(
      ApplicationInputSchema.safeParse({
        ...validApplication,
        status: 'Approved',
      }).success,
    ).toBe(false);
  });

  it('rejects oversized application values', () => {
    expect(
      ApplicationInputSchema.safeParse({
        ...validApplication,
        motivation: 'x'.repeat(2001),
      }).success,
    ).toBe(false);
  });

  it('accepts only Approved or Declined review decisions', () => {
    expect(ReviewInputSchema.safeParse({ status: 'Approved' }).success).toBe(true);
    expect(ReviewInputSchema.safeParse({ status: 'Declined' }).success).toBe(true);
    expect(ReviewInputSchema.safeParse({ status: 'Submitted' }).success).toBe(false);
  });
});
