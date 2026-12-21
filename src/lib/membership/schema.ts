import { z } from 'zod';

export const MEMBERSHIP_PRIVACY_NOTICE_VERSION = 'membership-privacy-v1';

export const ApplicationInputSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  academicLevel: z.string().trim().min(1).max(80),
  school: z.string().trim().min(2).max(120),
  researchInterests: z.string().trim().min(3).max(1500),
  skills: z.string().trim().max(1000),
  motivation: z.string().trim().min(10).max(2000),
  availability: z.string().trim().min(2).max(500),
  privacyNoticeAcknowledged: z.literal(true),
}).strict();

export const ReviewInputSchema = z.object({
  status: z.enum(['Under Review', 'Approved', 'Declined']),
}).strict();

export type ApplicationInput = z.infer<typeof ApplicationInputSchema>;
export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Approved' | 'Declined';
