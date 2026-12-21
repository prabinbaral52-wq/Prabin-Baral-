import 'server-only';

import { createHash } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import { ApiError } from './api';

export class RateLimitError extends ApiError {
  constructor(readonly retryAfterSeconds: number) {
    super('Too many requests. Please wait before trying again.', 429, 'RATE_LIMITED');
    this.name = 'RateLimitError';
  }
}

export async function consumeRateLimit(
  firestore: Firestore,
  scope: string,
  identifier: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
) {
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const documentId = createHash('sha256')
    .update(`${scope}:${identifier}`)
    .digest('hex');
  const ref = firestore.collection('rateLimits').doc(documentId);

  await firestore.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.data();
    const count =
      data?.windowStart === windowStart && typeof data.count === 'number'
        ? data.count
        : 0;
    if (count >= limit) {
      throw new RateLimitError(Math.max(1, Math.ceil((windowStart + windowMs - now) / 1000)));
    }
    transaction.set(ref, { windowStart, count: count + 1 });
  });
}
