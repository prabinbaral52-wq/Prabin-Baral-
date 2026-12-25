import 'server-only';
import { FieldValue, type Firestore } from 'firebase-admin/firestore';
import { normalizePhoneNumber } from '@/lib/phone';
import { hashPin, verifyPin } from '@/lib/server/pin';
import type { LoginInput, PublicUserProfile, RegisterInput } from './schema';

interface StoredUserDoc {
  fullName: string;
  phone: string;
  phoneDigits: string;
  pinHash: string;
}

export async function registerUser(
  db: Firestore,
  input: RegisterInput,
): Promise<
  | { ok: true; user: PublicUserProfile }
  | { ok: false; reason: 'INVALID_PHONE' | 'ALREADY_EXISTS' }
> {
  const normalized = normalizePhoneNumber(input.phone);
  if (!normalized) {
    return { ok: false, reason: 'INVALID_PHONE' };
  }

  const pinHash = hashPin(input.pin);
  const userRef = db.collection('users').doc(normalized.userId);

  const created = await db.runTransaction(async (tx) => {
    const snap = await tx.get(userRef);
    if (snap.exists) {
      return false;
    }
    tx.set(userRef, {
      userId: normalized.userId,
      fullName: input.fullName,
      phone: normalized.e164,
      phoneDigits: normalized.digits,
      searchName: input.fullName.toLowerCase(),
      pinHash,
      createdAt: FieldValue.serverTimestamp(),
      lastSignedInAt: FieldValue.serverTimestamp(),
    });
    return true;
  });

  if (!created) {
    return { ok: false, reason: 'ALREADY_EXISTS' };
  }

  return {
    ok: true,
    user: {
      userId: normalized.userId,
      fullName: input.fullName,
      phone: normalized.e164,
      phoneDigits: normalized.digits,
    },
  };
}

export async function authenticateUser(
  db: Firestore,
  input: LoginInput,
): Promise<
  | { ok: true; user: PublicUserProfile }
  | { ok: false; reason: 'INVALID_PHONE' | 'INVALID_CREDENTIALS'; phoneKey?: string }
> {
  const normalized = normalizePhoneNumber(input.phone);
  if (!normalized) {
    return { ok: false, reason: 'INVALID_PHONE' };
  }

  const userRef = db.collection('users').doc(normalized.userId);
  const snap = await userRef.get();
  if (!snap.exists) {
    return { ok: false, reason: 'INVALID_CREDENTIALS', phoneKey: normalized.userId };
  }

  const data = snap.data() as Partial<StoredUserDoc>;
  if (!data.pinHash || !verifyPin(input.pin, data.pinHash)) {
    return { ok: false, reason: 'INVALID_CREDENTIALS', phoneKey: normalized.userId };
  }

  await userRef
    .update({ lastSignedInAt: FieldValue.serverTimestamp() })
    .catch(() => undefined);

  return {
    ok: true,
    user: {
      userId: normalized.userId,
      fullName: data.fullName || 'FRSIC Member',
      phone: data.phone || normalized.e164,
      phoneDigits: data.phoneDigits || normalized.digits,
    },
  };
}

export async function getUserProfile(
  db: Firestore,
  userId: string,
): Promise<PublicUserProfile | null> {
  if (!/^u_[1-9]\d{7,14}$/.test(userId)) {
    return null;
  }
  const snap = await db.collection('users').doc(userId).get();
  if (!snap.exists) return null;
  const data = snap.data() as Partial<StoredUserDoc>;
  if (!data.fullName || !data.phone || !data.phoneDigits) {
    return null;
  }
  return {
    userId,
    fullName: data.fullName,
    phone: data.phone,
    phoneDigits: data.phoneDigits,
  };
}
