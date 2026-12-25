import 'server-only';
import { randomBytes } from 'node:crypto';
import { FieldValue, type Firestore } from 'firebase-admin/firestore';
import { normalizePhoneNumber } from '@/lib/phone';
import { CONTACT_PRIVACY_NOTICE_VERSION, type ContactInput } from './schema';

function generateContactReferenceId(): string {
  const year = new Date().getFullYear();
  const suffix = randomBytes(5).toString('hex').toUpperCase();
  return `CONTACT-${year}-${suffix}`;
}

export async function submitContactMessage(
  db: Firestore,
  input: ContactInput,
): Promise<{
  referenceId: string;
  phone: string;
  phoneDigits: string;
  email: string;
}> {
  const normalized = normalizePhoneNumber(input.phone);
  if (!normalized) {
    throw new Error('INVALID_PHONE');
  }

  const referenceId = generateContactReferenceId();
  const email = input.email?.trim() ?? '';

  await db.collection('contactMessages').doc(referenceId).set({
    referenceId,
    name: input.name,
    phone: normalized.e164,
    phoneDigits: normalized.digits,
    email,
    category: input.category,
    subject: input.subject,
    message: input.message,
    searchName: input.name.toLowerCase(),
    searchPhone: normalized.digits,
    searchSubject: input.subject.toLowerCase(),
    searchCategory: input.category.toLowerCase(),
    status: 'New',
    privacyNoticeVersion: CONTACT_PRIVACY_NOTICE_VERSION,
    privacyNoticeAcknowledgedAt: FieldValue.serverTimestamp(),
    submittedAt: FieldValue.serverTimestamp(),
    reviewedAt: null,
    reviewedBy: null,
  });

  return {
    referenceId,
    phone: normalized.e164,
    phoneDigits: normalized.digits,
    email,
  };
}
