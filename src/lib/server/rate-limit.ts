import 'server-only';
import { createHash } from 'node:crypto';
import { FieldValue, type Firestore } from 'firebase-admin/firestore';

export async function checkRateLimit(
  db: Firestore,
  key: string,
  maxRequests: number,
  windowMs: number,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const keyHash = createHash('sha256').update(key).digest('hex').slice(0, 40);
  const ref = db.collection('rateLimits').doc(keyHash);
  const now = Date.now();

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) {
      tx.set(ref, {
        count: 1,
        windowStartMs: now,
        updatedAt: FieldValue.serverTimestamp(),
      });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    const data = snap.data() as { count?: number; windowStartMs?: number };
    const windowStart = typeof data.windowStartMs === 'number' ? data.windowStartMs : 0;
    const count = typeof data.count === 'number' ? data.count : 0;

    if (now - windowStart >= windowMs) {
      tx.set(ref, {
        count: 1,
        windowStartMs: now,
        updatedAt: FieldValue.serverTimestamp(),
      });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (count >= maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((windowStart + windowMs - now) / 1000));
      return { allowed: false, retryAfterSeconds };
    }

    tx.update(ref, {
      count: count + 1,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { allowed: true, retryAfterSeconds: 0 };
  });
}

export async function resetRateLimit(db: Firestore, key: string): Promise<void> {
  const keyHash = createHash('sha256').update(key).digest('hex').slice(0, 40);
  await db.collection('rateLimits').doc(keyHash).delete().catch(() => undefined);
}
