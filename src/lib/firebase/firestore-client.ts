'use client';

import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  CONTACT_PRIVACY_NOTICE_VERSION,
  ContactInputSchema,
  ContactReviewInputSchema,
  type ContactStatus,
} from '@/lib/contact/schema';
import {
  ApplicationInputSchema,
  MEMBERSHIP_PRIVACY_NOTICE_VERSION,
  ReviewInputSchema,
  type ApplicationStatus,
} from '@/lib/membership/schema';
import { ADMIN_EMAIL, auth, db } from './client';
import { handleFirestoreError, OperationType } from './errors';

export interface MemberRecord {
  status: 'Approved';
  applicationReferenceId: string;
  approvedAt: string | null;
}

export interface OwnApplicationRecord {
  referenceId: string;
  fullName: string;
  status: ApplicationStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface AdminApplicationRecord {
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

export interface AdminApplicationsDashboard {
  counts: {
    total: number;
    submitted: number;
    underReview: number;
    approved: number;
    declined: number;
  };
  applications: AdminApplicationRecord[];
}

export interface AdminContactRecord {
  referenceId: string;
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  status: ContactStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface AdminContactDashboard {
  counts: {
    total: number;
    new: number;
    reviewed: number;
    archived: number;
  };
  messages: AdminContactRecord[];
}

const applicationTransitions: Record<ApplicationStatus, ApplicationStatus[]> = {
  Submitted: ['Under Review', 'Approved', 'Declined'],
  'Under Review': ['Approved', 'Declined'],
  Approved: [],
  Declined: [],
};

const contactTransitions: Record<ContactStatus, ContactStatus[]> = {
  New: ['Reviewed', 'Archived'],
  Reviewed: ['Archived'],
  Archived: [],
};

function generateReference(prefix: 'FRSIC' | 'CONTACT'): string {
  const year = new Date().getUTCFullYear();
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `${prefix}-${year}-${hex}`;
}

function normalizeSearch(value: string, maxLen: number): string {
  return value.trim().toLowerCase().slice(0, maxLen);
}

function toIsoString(value: unknown): string | null {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    const date = (value as { toDate: () => Date }).toDate();
    return date instanceof Date ? date.toISOString() : null;
  }
  return null;
}

export async function checkIsAdminClient(user: User): Promise<boolean> {
  if (!user.emailVerified || !user.email) return false;
  if (user.email.toLowerCase() === ADMIN_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path, auth);
  }
}

export async function upsertUserProfileClient(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const profilePayload = {
    email: user.email.slice(0, 254),
    displayName: (user.displayName ?? '').slice(0, 120),
    photoURL: user.photoURL ? user.photoURL.slice(0, 1000) : null,
    lastSignedInAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        ...profilePayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, profilePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path, auth);
  }
}

export async function getMembershipClient(uid: string): Promise<MemberRecord | null> {
  const path = `members/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'members', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (data.status !== 'Approved' || typeof data.applicationReferenceId !== 'string') return null;
    return {
      status: 'Approved',
      applicationReferenceId: data.applicationReferenceId,
      approvedAt: toIsoString(data.approvedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path, auth);
  }
}

export async function getOwnApplicationClient(uid: string): Promise<OwnApplicationRecord | null> {
  const controlPath = `applicationControls/${uid}`;
  let currentApplicationId: string | null = null;

  try {
    const controlSnap = await getDoc(doc(db, 'applicationControls', uid));
    if (controlSnap.exists()) {
      const value = controlSnap.data().currentApplicationId;
      if (typeof value === 'string' && value.length > 0) {
        currentApplicationId = value;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, controlPath, auth);
  }

  if (!currentApplicationId) return null;

  const appPath = `applications/${currentApplicationId}`;
  try {
    const appSnap = await getDoc(doc(db, 'applications', currentApplicationId));
    if (!appSnap.exists()) return null;
    const data = appSnap.data();
    return {
      referenceId: appSnap.id,
      fullName: String(data.fullName ?? ''),
      status: data.status as ApplicationStatus,
      submittedAt: toIsoString(data.submittedAt),
      reviewedAt: toIsoString(data.reviewedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, appPath, auth);
  }
}

export async function submitApplicationClient(
  user: User,
  rawInput: unknown,
): Promise<OwnApplicationRecord> {
  if (!user.emailVerified || !user.email) {
    throw new Error('A verified Google account is required to apply.');
  }

  const parsed = ApplicationInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new Error(firstIssue?.message ?? 'Please check all required application fields.');
  }
  const input = parsed.data;

  const controlRef = doc(db, 'applicationControls', user.uid);
  let hasExistingControl = false;

  try {
    const controlSnap = await getDoc(controlRef);
    if (controlSnap.exists()) {
      hasExistingControl = true;
      const previousId = controlSnap.data().currentApplicationId;
      if (typeof previousId === 'string' && previousId.length > 0) {
        const previousSnap = await getDoc(doc(db, 'applications', previousId));
        if (previousSnap.exists() && previousSnap.data().status !== 'Declined') {
          throw new Error('You already have an active application on file.');
        }
      }
    }
  } catch (error) {
    if (error instanceof Error && error.message === 'You already have an active application on file.') {
      throw error;
    }
    handleFirestoreError(error, OperationType.GET, `applicationControls/${user.uid}`, auth);
  }

  const referenceId = generateReference('FRSIC');
  const appRef = doc(db, 'applications', referenceId);
  const batch = writeBatch(db);

  batch.set(appRef, {
    applicantUid: user.uid,
    fullName: input.fullName,
    academicLevel: input.academicLevel,
    school: input.school,
    email: user.email,
    searchName: normalizeSearch(input.fullName, 100),
    searchSchool: normalizeSearch(input.school, 120),
    searchEmail: normalizeSearch(user.email, 254),
    searchReference: normalizeSearch(referenceId, 32),
    researchInterests: input.researchInterests,
    skills: input.skills,
    motivation: input.motivation,
    availability: input.availability,
    privacyNoticeVersion: MEMBERSHIP_PRIVACY_NOTICE_VERSION,
    privacyNoticeAcknowledgedAt: serverTimestamp(),
    status: 'Submitted',
    submittedAt: serverTimestamp(),
    reviewedAt: null,
    reviewedBy: null,
  });

  if (hasExistingControl) {
    batch.update(controlRef, {
      currentApplicationId: referenceId,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(controlRef, {
      currentApplicationId: referenceId,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `applications/${referenceId}`, auth);
  }

  return {
    referenceId,
    fullName: input.fullName,
    status: 'Submitted',
    submittedAt: new Date().toISOString(),
    reviewedAt: null,
  };
}

export async function submitContactMessageClient(
  rawInput: unknown,
): Promise<{ referenceId: string }> {
  const parsed = ContactInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new Error(firstIssue?.message ?? 'Please check all required contact fields.');
  }
  const input = parsed.data;
  const referenceId = generateReference('CONTACT');
  const path = `contactMessages/${referenceId}`;

  try {
    await setDoc(doc(db, 'contactMessages', referenceId), {
      name: input.name,
      email: input.email,
      category: input.category,
      subject: input.subject,
      message: input.message,
      searchName: normalizeSearch(input.name, 100),
      searchEmail: normalizeSearch(input.email, 254),
      searchSubject: normalizeSearch(input.subject, 150),
      searchCategory: normalizeSearch(input.category, 32),
      status: 'New',
      privacyNoticeVersion: CONTACT_PRIVACY_NOTICE_VERSION,
      privacyNoticeAcknowledgedAt: serverTimestamp(),
      submittedAt: serverTimestamp(),
      reviewedAt: null,
      reviewedBy: null,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path, auth);
  }

  return { referenceId };
}

export async function getAdminApplicationsClient(
  searchQuery = '',
): Promise<AdminApplicationsDashboard> {
  const appsCol = collection(db, 'applications');
  const normalized = searchQuery.trim().toLowerCase();

  try {
    const [totalSnap, submittedSnap, underReviewSnap, approvedSnap, declinedSnap, listSnap] =
      await Promise.all([
        getCountFromServer(appsCol),
        getCountFromServer(query(appsCol, where('status', '==', 'Submitted'))),
        getCountFromServer(query(appsCol, where('status', '==', 'Under Review'))),
        getCountFromServer(query(appsCol, where('status', '==', 'Approved'))),
        getCountFromServer(query(appsCol, where('status', '==', 'Declined'))),
        getDocs(query(appsCol, orderBy('submittedAt', 'desc'), limit(100))),
      ]);

    const applications: AdminApplicationRecord[] = listSnap.docs
      .map((snapshot) => {
        const data = snapshot.data();
        return {
          referenceId: snapshot.id,
          applicantUid: String(data.applicantUid ?? ''),
          fullName: String(data.fullName ?? ''),
          academicLevel: String(data.academicLevel ?? ''),
          school: String(data.school ?? ''),
          email: String(data.email ?? ''),
          researchInterests: String(data.researchInterests ?? ''),
          skills: String(data.skills ?? ''),
          motivation: String(data.motivation ?? ''),
          availability: String(data.availability ?? ''),
          status: data.status as ApplicationStatus,
          submittedAt: toIsoString(data.submittedAt),
          reviewedAt: toIsoString(data.reviewedAt),
        };
      })
      .filter((app) => {
        if (!normalized) return true;
        return (
          app.referenceId.toLowerCase().includes(normalized) ||
          app.fullName.toLowerCase().includes(normalized) ||
          app.school.toLowerCase().includes(normalized) ||
          app.email.toLowerCase().includes(normalized)
        );
      });

    return {
      counts: {
        total: totalSnap.data().count,
        submitted: submittedSnap.data().count,
        underReview: underReviewSnap.data().count,
        approved: approvedSnap.data().count,
        declined: declinedSnap.data().count,
      },
      applications,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'applications', auth);
  }
}

export async function reviewApplicationClient(
  application: AdminApplicationRecord,
  nextStatusRaw: string,
  adminUser: User,
): Promise<void> {
  if (!adminUser.emailVerified || !adminUser.email) {
    throw new Error('Verified administrator sign-in is required.');
  }
  const parsed = ReviewInputSchema.safeParse({ status: nextStatusRaw });
  if (!parsed.success) {
    throw new Error('Invalid review status.');
  }
  const nextStatus = parsed.data.status;
  if (!applicationTransitions[application.status]?.includes(nextStatus)) {
    throw new Error(`Cannot transition application from ${application.status} to ${nextStatus}.`);
  }

  const appRef = doc(db, 'applications', application.referenceId);
  const memberRef = doc(db, 'members', application.applicantUid);
  const auditRef = doc(collection(db, 'auditLogs'));
  const batch = writeBatch(db);

  batch.update(appRef, {
    status: nextStatus,
    reviewedAt: serverTimestamp(),
    reviewedBy: adminUser.uid,
  });

  if (nextStatus === 'Approved') {
    batch.set(memberRef, {
      status: 'Approved',
      applicationReferenceId: application.referenceId,
      approvedAt: serverTimestamp(),
    });
  } else if (nextStatus === 'Declined') {
    batch.delete(memberRef);
  }

  batch.set(auditRef, {
    action: 'APPLICATION_REVIEWED',
    targetType: 'application',
    targetId: application.referenceId,
    previousStatus: application.status,
    nextStatus,
    actorUid: adminUser.uid,
    actorEmail: adminUser.email,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `applications/${application.referenceId}`, auth);
  }
}

export async function getAdminContactMessagesClient(
  searchQuery = '',
): Promise<AdminContactDashboard> {
  const colRef = collection(db, 'contactMessages');
  const normalized = searchQuery.trim().toLowerCase();

  try {
    const [totalSnap, newSnap, reviewedSnap, archivedSnap, listSnap] = await Promise.all([
      getCountFromServer(colRef),
      getCountFromServer(query(colRef, where('status', '==', 'New'))),
      getCountFromServer(query(colRef, where('status', '==', 'Reviewed'))),
      getCountFromServer(query(colRef, where('status', '==', 'Archived'))),
      getDocs(query(colRef, orderBy('submittedAt', 'desc'), limit(100))),
    ]);

    const messages: AdminContactRecord[] = listSnap.docs
      .map((snapshot) => {
        const data = snapshot.data();
        return {
          referenceId: snapshot.id,
          name: String(data.name ?? ''),
          email: String(data.email ?? ''),
          category: String(data.category ?? ''),
          subject: String(data.subject ?? ''),
          message: String(data.message ?? ''),
          status: data.status as ContactStatus,
          submittedAt: toIsoString(data.submittedAt),
          reviewedAt: toIsoString(data.reviewedAt),
        };
      })
      .filter((msg) => {
        if (!normalized) return true;
        return (
          msg.referenceId.toLowerCase().includes(normalized) ||
          msg.name.toLowerCase().includes(normalized) ||
          msg.email.toLowerCase().includes(normalized) ||
          msg.subject.toLowerCase().includes(normalized) ||
          msg.category.toLowerCase().includes(normalized)
        );
      });

    return {
      counts: {
        total: totalSnap.data().count,
        new: newSnap.data().count,
        reviewed: reviewedSnap.data().count,
        archived: archivedSnap.data().count,
      },
      messages,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contactMessages', auth);
  }
}

export async function reviewContactMessageClient(
  message: AdminContactRecord,
  nextStatusRaw: string,
  adminUser: User,
): Promise<void> {
  if (!adminUser.emailVerified || !adminUser.email) {
    throw new Error('Verified administrator sign-in is required.');
  }
  const parsed = ContactReviewInputSchema.safeParse({ status: nextStatusRaw });
  if (!parsed.success) {
    throw new Error('Invalid contact status.');
  }
  const nextStatus = parsed.data.status;
  if (!contactTransitions[message.status]?.includes(nextStatus)) {
    throw new Error(`Cannot transition message from ${message.status} to ${nextStatus}.`);
  }

  const msgRef = doc(db, 'contactMessages', message.referenceId);
  const auditRef = doc(collection(db, 'auditLogs'));
  const batch = writeBatch(db);

  batch.update(msgRef, {
    status: nextStatus,
    reviewedAt: serverTimestamp(),
    reviewedBy: adminUser.uid,
  });

  batch.set(auditRef, {
    action: 'CONTACT_REVIEWED',
    targetType: 'contactMessage',
    targetId: message.referenceId,
    previousStatus: message.status,
    nextStatus,
    actorUid: adminUser.uid,
    actorEmail: adminUser.email,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${message.referenceId}`, auth);
  }
}
