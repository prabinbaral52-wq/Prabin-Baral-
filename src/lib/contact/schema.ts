import { z } from 'zod';
import { normalizePhoneNumber } from '@/lib/phone';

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
    name: z.string().trim().min(2, 'Enter your name.').max(100),
    phone: z.string().trim().min(7, 'Enter a valid phone or WhatsApp number.').max(24),
    email: z
      .union([z.literal(''), z.string().trim().email('Enter a valid email address.').max(254)])
      .optional(),
    category: ContactCategorySchema,
    subject: z.string().trim().min(3, 'Enter a short subject.').max(150),
    message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
    privacyAcknowledged: z.literal(true),
    website: z.string().max(200).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!normalizePhoneNumber(data.phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phone'],
        message: 'Enter a valid Nepali mobile number (e.g., 98XXXXXXXX) or international format (+...).',
      });
    }
  });

export type ContactInput = z.infer<typeof ContactInputSchema>;
export type ContactStatus = z.infer<typeof ContactStatusSchema>;
export type ContactCategory = z.infer<typeof ContactCategorySchema>;
