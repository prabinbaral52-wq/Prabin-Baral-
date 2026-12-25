import { z } from 'zod';

export const MEMBERSHIP_PRIVACY_NOTICE_VERSION = 'membership-privacy-v1';

export const ApplicationInputSchema = z
  .object({
    academicLevel: z.string().trim().min(1, 'Enter your grade or academic level.').max(80),
    school: z.string().trim().min(2, 'Enter your school or college.').max(120),
    researchInterests: z.string().trim().min(3, 'Describe your research interests.').max(1500),
    skills: z.string().trim().max(1000),
    motivation: z.string().trim().min(10, 'Write at least 10 characters on why you want to join.').max(2000),
    availability: z.string().trim().min(2, 'Describe your availability.').max(500),
    privacyNoticeAcknowledged: z.literal(true),
  })
  .strict();

export const ReviewInputSchema = z
  .object({
    status: z.enum(['Approved', 'Declined']),
  })
  .strict();

export type ApplicationInput = z.infer<typeof ApplicationInputSchema>;
export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Approved' | 'Declined';
