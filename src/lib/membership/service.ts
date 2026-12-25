import 'server-only';

import { randomBytes } from 'node:crypto';
import {
  FieldValue,
  type Firestore,
  type Timestamp,
} from 'firebase-admin/firestore';
import {
  MEMBERSHIP_PRIVACY_NOTICE_VERSION,
  type ApplicationInput,
  type ApplicationStatus,
} from './schema';
import type { AuthenticatedUser } from '@/lib/server/auth';
import { ApiError } from '@/lib/server/api';

export interface ApplicationRecord {
  referenceId: string;
  applicantUid: string;
  fullName: string;
  academicLevel: string;
  school: string;
  email: string;
  researchInterests: string;
  skills: string;
  motivation: string;
  availability: string;
  status: ApplicationStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
}

function isoDate(value: unknown): string | null {
  return value && typeof (value as Timestamp).toDate === 'function'
    ? (value as Timestamp).toDate().toISOString()
    : null;
}

function toApplication(referenceId: string, data: FirebaseFirestore.DocumentData): ApplicationRecord {
  return {
    referenceId,
    applicantUid: data.applicantUid,
    fullName: data.fullName,
    academicLevel: data.academicLevel,
    school: data.school,
    email: data.email,
    researchInterests: data.researchInterests,
    skills: data.skills,
    motivation: data.motivation,
    availability: data.availability,
    status: data.status,
    submittedAt: isoDate(data.submittedAt),
    reviewedAt: isoDate(data.reviewedAt),
  };
}

export async function getOwnApplication(firestore: Firestore, uid: string) {
  const control = await firestore.collection('applicationControls').doc(uid).get();
  const referenceId = control.data()?.currentApplicationId;
  if (typeof referenceId !== 'string') return null;
  const snapshot = await firestore.collection('applications').doc(referenceId).get();
  if (!snapshot.exists || snapshot.data()?.applicantUid !== uid) return null;
  return toApplication(snapshot.id, snapshot.data()!);
}

export async function submitApplication(
  firestore: Firestore,
  user: AuthenticatedUser,
  input: ApplicationInput,
) {
  const referenceId = `FRSIC-${new Date().getUTCFullYear()}-${randomBytes(5).toString('hex').toUpperCase()}`;
  const applicationRef = firestore.collection('applications').doc(referenceId);
  const controlRef = firestore.collection('applicationControls').doc(user.uid);

  await firestore.runTransaction(async (transaction) => {
    const [control, newApplication] = await Promise.all([
      transaction.get(controlRef),
      transaction.get(applicationRef),
    ]);
    if (newApplication.exists) {
      throw new ApiError('Please submit again.', 503, 'REFERENCE_COLLISION');
    }

    const previousReference = control.data()?.currentApplicationId;
    if (typeof previousReference === 'string') {
      const previous = await transaction.get(
        firestore.collection('applications').doc(previousReference),
      );
      const previousStatus = previous.data()?.status;
      if (previousStatus === 'Submitted' || previousStatus === 'Under Review' || previousStatus === 'Approved') {
        throw new ApiError(
          'You already have an application being processed.',
          409,
          'ACTIVE_APPLICATION_EXISTS',
        );
      }
    }

    const record = {
      applicantUid: user.uid,
      fullName: input.fullName,
      academicLevel: input.academicLevel,
      school: input.school,
      email: user.email,
      searchName: input.fullName.toLowerCase(),
      searchSchool: input.school.toLowerCase(),
      searchEmail: user.email,
      searchReference: referenceId.toLowerCase(),
      researchInterests: input.researchInterests,
      skills: input.skills,
      motivation: input.motivation,
      availability: input.availability,
      privacyNoticeVersion: MEMBERSHIP_PRIVACY_NOTICE_VERSION,
      privacyNoticeAcknowledgedAt: FieldValue.serverTimestamp(),
      status: 'Submitted' satisfies ApplicationStatus,
      submittedAt: FieldValue.serverTimestamp(),
      reviewedAt: null,
      reviewedBy: null,
    };

    transaction.create(applicationRef, record);
    transaction.set(controlRef, {
      currentApplicationId: referenceId,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  const saved = await applicationRef.get();
  return toApplication(referenceId, saved.data()!);
}

export async function getMembership(firestore: Firestore, uid: string) {
  const snapshot = await firestore.collection('members').doc(uid).get();
  if (!snapshot.exists || snapshot.data()?.status !== 'Approved') return null;
  const data = snapshot.data()!;
  return {
    uid,
    status: data.status as 'Approved',
    applicationReferenceId: data.applicationReferenceId as string,
    approvedAt: isoDate(data.approvedAt),
  };
}

export async function reviewApplication(
  firestore: Firestore,
  referenceId: string,
  reviewer: AuthenticatedUser,
  nextStatus: Exclude<ApplicationStatus, 'Submitted'>,
) {
  const applicationRef = firestore.collection('applications').doc(referenceId);
  const auditRef = firestore.collection('auditLogs').doc();
  const memberCollection = firestore.collection('members');

  await firestore.runTransaction(async (transaction) => {
    const application = await transaction.get(applicationRef);
    if (!application.exists) {
      throw new ApiError('Application not found.', 404, 'APPLICATION_NOT_FOUND');
    }
    const data = application.data()!;
    const currentStatus = data.status as ApplicationStatus;
    const allowedTransitions: Record<ApplicationStatus, ApplicationStatus[]> = {
      Submitted: ['Under Review', 'Approved', 'Declined'],
      'Under Review': ['Approved', 'Declined'],
      Approved: [],
      Declined: [],
    };
    if (!allowedTransitions[currentStatus]?.includes(nextStatus)) {
      throw new ApiError('This application has already been reviewed.', 409, 'INVALID_STATUS_TRANSITION');
    }

    transaction.update(applicationRef, {
      status: nextStatus,
      reviewedAt: FieldValue.serverTimestamp(),
      reviewedBy: reviewer.uid,
    });

    if (nextStatus === 'Approved') {
      transaction.set(memberCollection.doc(data.applicantUid), {
        status: 'Approved',
        applicationReferenceId: referenceId,
        approvedAt: FieldValue.serverTimestamp(),
      });
    } else if (nextStatus === 'Declined') {
      transaction.delete(memberCollection.doc(data.applicantUid));
    }

    transaction.create(auditRef, {
      actorUid: reviewer.uid,
      actorEmail: reviewer.email,
      action: 'application.reviewed',
      applicationReferenceId: referenceId,
      previousStatus: currentStatus,
      newStatus: nextStatus,
      createdAt: FieldValue.serverTimestamp(),
    });
  });
}

export async function getAdminDashboard(firestore: Firestore, search = '') {
  const collection = firestore.collection('applications');
  const [total, submitted, underReview, approved, declined] = await Promise.all([
    collection.count().get(),
    collection.where('status', '==', 'Submitted').count().get(),
    collection.where('status', '==', 'Under Review').count().get(),
    collection.where('status', '==', 'Approved').count().get(),
    collection.where('status', '==', 'Declined').count().get(),
  ]);
  const normalizedSearch = search.trim().toLowerCase();
  let snapshots;

  if (normalizedSearch.length >= 2) {
    const fields = ['searchName', 'searchSchool', 'searchEmail', 'searchReference'];
    const matching = await Promise.all(
      fields.map((field) =>
        collection
          .where(field, '>=', normalizedSearch)
          .where(field, '<=', `${normalizedSearch}\uf8ff`)
          .limit(50)
          .get(),
      ),
    );
    const docs = new Map<string, FirebaseFirestore.QueryDocumentSnapshot>();
    for (const result of matching) {
      for (const document of result.docs) docs.set(document.id, document);
    }
    snapshots = [...docs.values()]
      .sort((a, b) => (b.data().submittedAt?.toMillis?.() ?? 0) - (a.data().submittedAt?.toMillis?.() ?? 0))
      .slice(0, 100);
  } else {
    const result = await collection.orderBy('submittedAt', 'desc').limit(100).get();
    snapshots = result.docs;
  }

  return {
    counts: {
      total: total.data().count,
      submitted: submitted.data().count,
      underReview: underReview.data().count,
      approved: approved.data().count,
      declined: declined.data().count,
    },
    applications: snapshots.map((document) => toApplication(document.id, document.data())),
  };
}
