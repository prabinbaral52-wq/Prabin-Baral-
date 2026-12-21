import { ApplicationInputSchema } from '@/lib/membership/schema';
import { getOwnApplication, submitApplication } from '@/lib/membership/service';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { ApiError, apiErrorResponse, privateJson, readJsonBody, requireSameOrigin } from '@/lib/server/api';
import { requireUserRequest } from '@/lib/server/auth';
import { consumeRateLimit } from '@/lib/server/rate-limit';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    const user = await requireUserRequest(request);
    const application = await getOwnApplication(getAdminFirestore(), user.uid);
    if (!application) {
      throw new ApiError('No application has been submitted yet.', 404, 'APPLICATION_NOT_FOUND');
    }
    return privateJson({ application });
  } catch (error) {
    return apiErrorResponse(error, 'membership-application-read');
  }
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await requireUserRequest(request);
    const input = ApplicationInputSchema.parse(await readJsonBody(request));
    const firestore = getAdminFirestore();

    await consumeRateLimit(firestore, 'application-user', user.uid, 3, 24 * 60 * 60 * 1000);

    const application = await submitApplication(firestore, user, input);
    return privateJson({ application }, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, 'membership-application-submit');
  }
}
