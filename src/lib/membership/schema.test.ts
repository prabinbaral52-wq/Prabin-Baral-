import { describe, expect, it } from 'vitest';
import { ApplicationInputSchema, ReviewInputSchema } from './schema';

const validApplication = {
  fullName: '  A Student  ',
  academicLevel: 'Grade 11',
  school: 'Vinayak Siddha College',
  researchInterests: 'Scientific inquiry',
  skills: '',
  motivation: 'I want to learn research methods.',
  availability: 'Two afternoons per week',
  privacyNoticeAcknowledged: true,
};

describe('membership request validation', () => {
  it('trims fields and accepts the minimum application information', () => {
    const result = ApplicationInputSchema.parse(validApplication);
    expect(result.fullName).toBe('A Student');
  });

  it('rejects missing privacy acknowledgement and unknown personal data fields', () => {
    expect(ApplicationInputSchema.safeParse({
      ...validApplication,
      privacyNoticeAcknowledged: false,
    }).success).toBe(false);
    expect(ApplicationInputSchema.safeParse({
      ...validApplication,
      homeAddress: 'unnecessary',
    }).success).toBe(false);
  });

  it('rejects empty names and overlong application values', () => {
    expect(ApplicationInputSchema.safeParse({
      ...validApplication,
      fullName: ' ',
    }).success).toBe(false);
    expect(ApplicationInputSchema.safeParse({
      ...validApplication,
      motivation: 'x'.repeat(2001),
    }).success).toBe(false);
  });

  it('accepts only administrator-review statuses', () => {
    expect(ReviewInputSchema.safeParse({ status: 'Approved' }).success).toBe(true);
    expect(ReviewInputSchema.safeParse({ status: 'Submitted' }).success).toBe(false);
    expect(ReviewInputSchema.safeParse({ status: 'Approved', reviewerEmail: 'self@example.test' }).success).toBe(false);
  });
});
