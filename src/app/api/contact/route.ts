import { createHash } from 'node:crypto';
import { ContactInputSchema } from '@/lib/contact/schema';
import { submitContactMessage } from '@/lib/contact/service';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { ApiError, apiErrorResponse, privateJson, readJsonBody, requireSameOrigin } from '@/lib/server/api';
import { consumeRateLimit } from '@/lib/server/rate-limit';

export const runtime = 'nodejs';

function getTrustedClientIp(request: Request): string | null {
  // Prefer Vercel's trusted header when present (set by the platform, not the client).
  const vercelIp = request.headers.get('x-vercel-forwarded-for');
  if (vercelIp) {
    const first = vercelIp.split(',')[0]?.trim();
    if (first) return first;
  }

  // Fall back to x-forwarded-for only if the request appears to come through a known proxy
  // (in production this is typically Vercel). Do not trust arbitrary client-supplied values
  // without additional verification. For local development this may be absent.
  const xff = request.headers.get('x-forwarded-for');
  if (xff && process.env.VERCEL === '1') {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }

  return null;
}

function hashIdentifier(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const input = ContactInputSchema.parse(await readJsonBody(request, 12_288));
    const firestore = getAdminFirestore();

    const clientIp = getTrustedClientIp(request);
    const ipKey = clientIp ? hashIdentifier(clientIp) : null;
    const emailKey = hashIdentifier(input.email.toLowerCase());

    // Rate limit by IP (when trusted) and always by email to reduce abuse.
    if (ipKey) {
      await consumeRateLimit(firestore, 'contact-ip', ipKey, 5, 60 * 60 * 1000);
    }
    await consumeRateLimit(firestore, 'contact-email', emailKey, 3, 24 * 60 * 60 * 1000);

    const message = await submitContactMessage(firestore, input, ipKey);
    return privateJson({ referenceId: message.referenceId }, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, 'contact-submit');
  }
}
