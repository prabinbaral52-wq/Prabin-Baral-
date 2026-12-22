import 'server-only';

import { randomBytes } from 'node:crypto';
import {
  FieldValue,
  type Firestore,
  type Timestamp,
} from 'firebase-admin/firestore';
import {
  CONTACT_PRIVACY_NOTICE_VERSION,
  type ContactInput,
  type ContactStatus,
} from './schema';
import type { AuthenticatedUser } from '@/lib/server/auth';
import { ApiError } from '@/lib/server/api';

export interface ContactMessageRecord {
  referenceId: string;
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  status: ContactStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  privacyNoticeVersion: string;
}

function isoDate(value: unknown): string | null {
  return value && typeof (value as Timestamp).toDate === 'function'
    ? (value as Timestamp).toDate().toISOString()
    : null;
}

function toContactMessage(referenceId: string, data: FirebaseFirestore.DocumentData): ContactMessageRecord {
  return {
    referenceId,
    name: data.name,
    email: data.email,
    category: data.category,
    subject: data.subject,
    message: data.message,
    status: data.status,
    submittedAt: isoDate(data.submittedAt),
    reviewedAt: isoDate(data.reviewedAt),
    reviewedBy: typeof data.reviewedBy === 'string' ? data.reviewedBy : null,
    privacyNoticeVersion: data.privacyNoticeVersion,
  };
}

export async function submitContactMessage(
  firestore: Firestore,
  input: ContactInput,
  clientIpHash: string | null,
) {
  const referenceId = `CONTACT-${new Date().getUTCFullYear()}-${randomBytes(5).toString('hex').toUpperCase()}`;
  const messageRef = firestore.collection('contactMessages').doc(referenceId);
  const auditRef = firestore.collection('auditLogs').doc();

  const normalizedEmail = input.email.toLowerCase();

  await firestore.runTransaction(async (transaction) => {
    const existing = await transaction.get(messageRef);
    if (existing.exists) {
      throw new ApiError('Please submit again.', 503, 'REFERENCE_COLLISION');
    }

    const record = {
      name: input.name,
      email: normalizedEmail,
      category: input.category,
      subject: input.subject,
      message: input.message,
      searchName: input.name.toLowerCase(),
      searchEmail: normalizedEmail,
      searchSubject: input.subject.toLowerCase(),
      searchCategory: input.category.toLowerCase(),
      status: 'New' satisfies ContactStatus,
      privacyNoticeVersion: CONTACT_PRIVACY_NOTICE_VERSION,
      privacyNoticeAcknowledgedAt: FieldValue.serverTimestamp(),
      submittedAt: FieldValue.serverTimestamp(),
      reviewedAt: null,
      reviewedBy: null,
      clientIpHash: clientIpHash,
    };

    transaction.create(messageRef, record);
    transaction.create(auditRef, {
      action: 'contact.submitted',
      contactReferenceId: referenceId,
      email: normalizedEmail,
      category: input.category,
      createdAt: FieldValue.serverTimestamp(),
    });
  });

  const saved = await messageRef.get();
  return toContactMessage(referenceId, saved.data()!);
}

export async function reviewContactMessage(
  firestore: Firestore,
  referenceId: string,
  reviewer: AuthenticatedUser,
  nextStatus: 'Reviewed' | 'Archived',
) {
  const messageRef = firestore.collection('contactMessages').doc(referenceId);
  const auditRef = firestore.collection('auditLogs').doc();

  await firestore.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(messageRef);
    if (!snapshot.exists) {
      throw new ApiError('Contact message not found.', 404, 'CONTACT_NOT_FOUND');
    }
    const data = snapshot.data()!;
    const currentStatus = data.status as ContactStatus;

    const allowed: Record<ContactStatus, Array<'Reviewed' | 'Archived'>> = {
      New: ['Reviewed', 'Archived'],
      Reviewed: ['Archived'],
      Archived: [],
    };

    if (!allowed[currentStatus]?.includes(nextStatus)) {
      throw new ApiError('This status change is not allowed.', 409, 'INVALID_STATUS_TRANSITION');
    }

    transaction.update(messageRef, {
      status: nextStatus,
      reviewedAt: FieldValue.serverTimestamp(),
      reviewedBy: reviewer.uid,
    });

    transaction.create(auditRef, {
      actorUid: reviewer.uid,
      actorEmail: reviewer.email,
      action: 'contact.reviewed',
      contactReferenceId: referenceId,
      previousStatus: currentStatus,
      newStatus: nextStatus,
      createdAt: FieldValue.serverTimestamp(),
    });
  });
}

export async function getAdminContactMessages(firestore: Firestore, search = '') {
  const collection = firestore.collection('contactMessages');
  const [total, newCount, reviewed, archived] = await Promise.all([
    collection.count().get(),
    collection.where('status', '==', 'New').count().get(),
    collection.where('status', '==', 'Reviewed').count().get(),
    collection.where('status', '==', 'Archived').count().get(),
  ]);

  const normalizedSearch = search.trim().toLowerCase();
  let snapshots;

  if (normalizedSearch.length >= 2) {
    const fields = ['searchName', 'searchEmail', 'searchSubject', 'searchCategory'];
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
      new: newCount.data().count,
      reviewed: reviewed.data().count,
      archived: archived.data().count,
    },
    messages: snapshots.map((document) => toContactMessage(document.id, document.data())),
  };
}
