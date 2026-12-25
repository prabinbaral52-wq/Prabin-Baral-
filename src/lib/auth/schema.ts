import { z } from 'zod';
import { normalizePhoneNumber } from '@/lib/phone';

export const PIN_REGEX = /^\d{4,6}$/;

export const RegisterInputSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name (at least 2 characters).').max(100),
    phone: z.string().trim().min(7, 'Enter a valid phone number.').max(24),
    pin: z.string().trim().regex(PIN_REGEX, 'Choose a 4 to 6 digit numeric PIN.'),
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

export const LoginInputSchema = z
  .object({
    phone: z.string().trim().min(7, 'Enter your phone number.').max(24),
    pin: z.string().trim().regex(PIN_REGEX, 'Enter your 4 to 6 digit PIN.'),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!normalizePhoneNumber(data.phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phone'],
        message: 'Enter a valid phone number.',
      });
    }
  });

export const ForgotPinInputSchema = z
  .object({
    phone: z.string().trim().min(7, 'Enter your registered phone number.').max(24),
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

export const ResetPinInputSchema = z
  .object({
    phone: z.string().trim().min(7, 'Enter your phone number.').max(24),
    code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit reset code.'),
    newPin: z.string().trim().regex(PIN_REGEX, 'Choose a new 4 to 6 digit numeric PIN.'),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!normalizePhoneNumber(data.phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phone'],
        message: 'Enter a valid phone number.',
      });
    }
  });

export type RegisterInput = z.infer<typeof RegisterInputSchema>;
export type LoginInput = z.infer<typeof LoginInputSchema>;
export type ForgotPinInput = z.infer<typeof ForgotPinInputSchema>;
export type ResetPinInput = z.infer<typeof ResetPinInputSchema>;

export interface PublicUserProfile {
  userId: string;
  fullName: string;
  phone: string;
  phoneDigits: string;
}
