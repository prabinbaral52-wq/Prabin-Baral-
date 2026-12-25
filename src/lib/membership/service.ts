import 'server-only';
import { randomBytes } from 'node:crypto';
import { FieldValue, type Firestore, type Timestamp } from 'firebase-admin/firestore';
import type { PublicUserProfile } from '@/lib/auth/schema';
import {
  MEMBERSHIP_PRIVACY_NOTICE_VERSION,
  type ApplicationInput,
  type ApplicationStatus,
} from './schema';

export interface ApplicationStatusView {
  referenceId: string;
  fullName: string;
  phone: string;
  academicLevel: string;
  school: string;
  status: ApplicationStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface MemberProfileView {
  userId: string;
  fullName: string;
  phone: string;
  status: 'Approved';
  applicationReferenceId: string;
  approvedAt: string | null;
}

function toIsoString(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === 'object' && 'toDate' in value && typeof (value as Timestamp).toDate === 'function') {
    return (value as Timestamp).toDate().toISOString();
  }
  return null;
}

function generateApplicationReferenceId(): string {
  const year = new Date().getFullYear();
  const suffix = randomBytes(5).toString('hex').toUpperCase();
  return `FRSIC-${year}-${suffix}`;
}

export async function submitApplication(
  db: Firestore,
  user: PublicUserProfile,
  input: ApplicationInput,
): Promise<
  | { ok: true; referenceId: string }
  | { ok: false; reason: 'ALREADY_APPLIED'; existingReferenceId: string }
> {
  const referenceId = generateApplicationReferenceId();
  const controlRef = db.collection('applicationControls').doc(user.userId);
  const appRef = db.collection('applications').doc(referenceId);

  const outcome = await db.runTransaction(async (tx) => {
    const controlSnap = await tx.get(controlRef);
    if (controlSnap.exists) {
      const existing = controlSnap.data() as { activeApplicationId?: string };
      return {
        ok: false as const,
        reason: 'ALREADY_APPLIED' as const,
        existingReferenceId: existing.activeApplicationId || '',
      };
    }

    tx.set(appRef, {
      referenceId,
      applicantUserId: user.userId,
      fullName: user.fullName,
      phone: user.phone,
      phoneDigits: user.phoneDigits,
      academicLevel: input.academicLevel,
      school: input.school,
      searchName: user.fullName.toLowerCase(),
      searchSchool: input.school.toLowerCase(),
      searchPhone: user.phoneDigits,
      searchReference: referenceId.toLowerCase(),
      researchInterests: input.researchInterests,
      skills: input.skills,
      motivation: input.motivation,
      availability: input.availability,
      privacyNoticeVersion: MEMBERSHIP_PRIVACY_NOTICE_VERSION,
      privacyNoticeAcknowledgedAt: FieldValue.serverTimestamp(),
      status: 'Submitted',
      submittedAt: FieldValue.serverTimestamp(),
      reviewedAt: null,
      reviewedBy: null,
    });

    tx.set(controlRef, {
      activeApplicationId: referenceId,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return { ok: true as const, referenceId };
  });

  return outcome;
}

export async function getOwnApplication(
  db: Firestore,
  userId: string,
): Promise<ApplicationStatusView | null> {
  const controlSnap = await db.collection('applicationControls').doc(userId).get();
  if (!controlSnap.exists) return null;

  const { activeApplicationId } = controlSnap.data() as { activeApplicationId?: string };
  if (!activeApplicationId) return null;

  const appSnap = await db.collection('applications').doc(activeApplicationId).get();
  if (!appSnap.exists) return null;

  const data = appSnap.data() as Record<string, unknown>;
  if (data.applicantUserId !== userId) return null;

  return {
    referenceId: appSnap.id,
    fullName: String(data.fullName ?? ''),
    phone: String(data.phone ?? ''),
    academicLevel: String(data.academicLevel ?? ''),
    school: String(data.school ?? ''),
    status: (data.status as ApplicationStatus) ?? 'Submitted',
    submittedAt: toIsoString(data.submittedAt),
    reviewedAt: toIsoString(data.reviewedAt),
  };
}

export async function getMembership(
  db: Firestore,
  userId: string,
): Promise<MemberProfileView | null> {
  const snap = await db.collection('members').doc(userId).get();
  if (!snap.exists) return null;
  const data = snap.data() as Record<string, unknown>;
  if (data.status !== 'Approved') return null;

  return {
    userId: snap.id,
    fullName: String(data.fullName ?? ''),
    phone: String(data.phone ?? ''),
    status: 'Approved',
    applicationReferenceId: String(data.applicationReferenceId ?? ''),
    approvedAt: toIsoString(data.approvedAt),
  };
}

export async function reviewApplicationFromTelegram(
  db: Firestore,
  params: {
    referenceId: string;
    decision: 'Approved' | 'Declined';
    reviewerLabel: string;
  },
): Promise<
  | {
      ok: true;
      status: 'Approved' | 'Declined';
      fullName: string;
      phone: string;
      phoneDigits: string;
    }
  | {
      ok: false;
      reason: 'NOT_FOUND' | 'ALREADY_DECIDED';
      currentStatus?: 'Approved' | 'Declined';
      fullName?: string;
      phone?: string;
      phoneDigits?: string;
    }
> {
  const appRef = db.collection('applications').doc(params.referenceId);

  return db.runTransaction(async (tx) => {
    const appSnap = await tx.get(appRef);
    if (!appSnap.exists) {
      return { ok: false as const, reason: 'NOT_FOUND' as const };
    }

    const data = appSnap.data() as {
      applicantUserId?: string;
      fullName?: string;
      phone?: string;
      phoneDigits?: string;
      status?: ApplicationStatus;
    };

    const currentStatus = data.status ?? 'Submitted';
    const fullName = data.fullName ?? 'Applicant';
    const phone = data.phone ?? '';
    const phoneDigits = data.phoneDigits ?? '';
    const applicantUserId = data.applicantUserId ?? '';

    if (currentStatus === 'Approved' || currentStatus === 'Declined') {
      return {
        ok: false as const,
        reason: 'ALREADY_DECIDED' as const,
        currentStatus,
        fullName,
        phone,
        phoneDigits,
      };
    }

    tx.update(appRef, {
      status: params.decision,
      reviewedAt: FieldValue.serverTimestamp(),
      reviewedBy: params.reviewerLabel,
    });

    if (applicantUserId) {
      const memberRef = db.collection('members').doc(applicantUserId);
      if (params.decision === 'Approved') {
        tx.set(memberRef, {
          userId: applicantUserId,
          fullName,
          phone,
          phoneDigits,
          status: 'Approved',
          applicationReferenceId: params.referenceId,
          approvedAt: FieldValue.serverTimestamp(),
          approvedBy: params.reviewerLabel,
        });
      } else {
        tx.delete(memberRef);
      }
    }

    const auditRef = db.collection('auditLogs').doc();
    tx.set(auditRef, {
      action: params.decision === 'Approved' ? 'APPLICATION_APPROVED' : 'APPLICATION_DECLINED',
      targetType: 'application',
      targetId: params.referenceId,
      applicantUserId,
      actorId: params.reviewerLabel,
      source: 'telegram-webhook',
      createdAt: FieldValue.serverTimestamp(),
    });

    return {
      ok: true as const,
      status: params.decision,
      fullName,
      phone,
      phoneDigits,
    };
  });
}
