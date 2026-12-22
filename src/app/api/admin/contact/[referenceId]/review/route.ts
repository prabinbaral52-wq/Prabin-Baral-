import { z } from 'zod';
import { ContactReviewInputSchema } from '@/lib/contact/schema';
import { reviewContactMessage } from '@/lib/contact/service';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { apiErrorResponse, privateJson, readJsonBody, requireSameOrigin } from '@/lib/server/api';
import { requireAdminRequest } from '@/lib/server/auth';
import { consumeRateLimit } from '@/lib/server/rate-limit';

export const runtime = 'nodejs';

export async function POST(
  request: Request,
  context: { params: Promise<{ referenceId: string }> },
) {
  try {
    requireSameOrigin(request);
    const reviewer = await requireAdminRequest(request);
    const { referenceId } = await context.params;
    const validatedReference = z.string().regex(/^CONTACT-\d{4}-[A-F0-9]{10}$/).parse(referenceId);
    const { status } = ContactReviewInputSchema.parse(await readJsonBody(request, 4096));
    const firestore = getAdminFirestore();
    await consumeRateLimit(firestore, 'admin-contact-review', reviewer.uid, 120, 60 * 60 * 1000);
    await reviewContactMessage(firestore, validatedReference, reviewer, status);
    return privateJson({ referenceId: validatedReference, status });
  } catch (error) {
    return apiErrorResponse(error, 'admin-contact-review');
  }
}
