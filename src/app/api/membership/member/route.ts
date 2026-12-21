import { getAdminFirestore } from '@/lib/firebase/admin';
import { getMembership } from '@/lib/membership/service';
import { ApiError, apiErrorResponse, privateJson } from '@/lib/server/api';
import { requireUserRequest } from '@/lib/server/auth';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    const user = await requireUserRequest(request);
    const membership = await getMembership(getAdminFirestore(), user.uid);
    if (!membership) {
      throw new ApiError('An approved membership is required.', 403, 'MEMBERSHIP_REQUIRED');
    }
    return privateJson({ membership });
  } catch (error) {
    return apiErrorResponse(error, 'membership-read');
  }
}
