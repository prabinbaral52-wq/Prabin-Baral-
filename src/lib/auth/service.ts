import 'server-only';
import { randomInt } from 'node:crypto';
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

const RESET_TTL_MS = 10 * 60 * 1000;
const RESET_MAX_ATTEMPTS = 5;

export async function requestPinReset(
  db: Firestore,
  phone: string,
): Promise<
  | { found: true; user: PublicUserProfile; code: string }
  | { found: false }
> {
  const normalized = normalizePhoneNumber(phone);
  if (!normalized) return { found: false };

  const userSnap = await db.collection('users').doc(normalized.userId).get();
  if (!userSnap.exists) return { found: false };

  const data = userSnap.data() as Partial<StoredUserDoc>;
  const user: PublicUserProfile = {
    userId: normalized.userId,
    fullName: data.fullName || 'FRSIC Member',
    phone: data.phone || normalized.e164,
    phoneDigits: data.phoneDigits || normalized.digits,
  };

  const code = String(randomInt(100000, 1000000));
  const codeHash = hashPin(code);

  await db.collection('pinResets').doc(user.userId).set({
    userId: user.userId,
    codeHash,
    attempts: 0,
    expiresAtMs: Date.now() + RESET_TTL_MS,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { found: true, user, code };
}

export async function verifyAndResetPin(
  db: Firestore,
  params: { phone: string; code: string; newPin: string },
): Promise<
  | { ok: true; user: PublicUserProfile }
  | { ok: false; reason: 'INVALID_OR_EXPIRED' | 'TOO_MANY_ATTEMPTS' }
> {
  const normalized = normalizePhoneNumber(params.phone);
  if (!normalized) {
    return { ok: false, reason: 'INVALID_OR_EXPIRED' };
  }

  const resetRef = db.collection('pinResets').doc(normalized.userId);
  const userRef = db.collection('users').doc(normalized.userId);
  const newPinHash = hashPin(params.newPin);
  const now = Date.now();

  return db.runTransaction(async (tx) => {
    const [resetSnap, userSnap] = await Promise.all([tx.get(resetRef), tx.get(userRef)]);
    if (!resetSnap.exists || !userSnap.exists) {
      return { ok: false as const, reason: 'INVALID_OR_EXPIRED' as const };
    }

    const resetData = resetSnap.data() as {
      codeHash?: string;
      attempts?: number;
      expiresAtMs?: number;
    };

    const attempts = typeof resetData.attempts === 'number' ? resetData.attempts : 0;
    const expiresAtMs = typeof resetData.expiresAtMs === 'number' ? resetData.expiresAtMs : 0;

    if (attempts >= RESET_MAX_ATTEMPTS) {
      return { ok: false as const, reason: 'TOO_MANY_ATTEMPTS' as const };
    }

    if (now > expiresAtMs) {
      tx.delete(resetRef);
      return { ok: false as const, reason: 'INVALID_OR_EXPIRED' as const };
    }

    if (!resetData.codeHash || !verifyPin(params.code, resetData.codeHash)) {
      tx.update(resetRef, {
        attempts: attempts + 1,
        updatedAt: FieldValue.serverTimestamp(),
      });
      return { ok: false as const, reason: 'INVALID_OR_EXPIRED' as const };
    }

    const userData = userSnap.data() as Partial<StoredUserDoc>;
    tx.update(userRef, {
      pinHash: newPinHash,
      lastSignedInAt: FieldValue.serverTimestamp(),
    });
    tx.delete(resetRef);

    return {
      ok: true as const,
      user: {
        userId: normalized.userId,
        fullName: userData.fullName || 'FRSIC Member',
        phone: userData.phone || normalized.e164,
        phoneDigits: userData.phoneDigits || normalized.digits,
      },
    };
  });
}
