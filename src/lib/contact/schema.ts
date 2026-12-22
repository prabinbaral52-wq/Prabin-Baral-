import { z } from 'zod';

export const CONTACT_PRIVACY_NOTICE_VERSION = 'contact-privacy-v1';

export const ContactCategorySchema = z.enum([
  'General',
  'Research',
  'FRSIC',
  'Collaboration',
]);

export const ContactStatusSchema = z.enum(['New', 'Reviewed', 'Archived']);

export const ContactInputSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254),
    category: ContactCategorySchema,
    subject: z.string().trim().min(3).max(150),
    message: z.string().trim().min(10).max(4000),
    privacyAcknowledged: z.literal(true),
  })
  .strict();

export const ContactReviewInputSchema = z
  .object({
    status: z.enum(['Reviewed', 'Archived']),
  })
  .strict();

export type ContactInput = z.infer<typeof ContactInputSchema>;
export type ContactStatus = z.infer<typeof ContactStatusSchema>;
export type ContactCategory = z.infer<typeof ContactCategorySchema>;
