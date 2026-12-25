import { getAdminFirestore } from '@/lib/firebase/admin';
import { getMembership } from '@/lib/membership/service';
import { handleRouteError, jsonError, jsonOk } from '@/lib/server/api';
import { readCookieFromRequest, verifySessionToken } from '@/lib/server/session';

export async function GET(request: Request) {
  const session = verifySessionToken(readCookieFromRequest(request));
  if (!session) {
    return jsonError('Sign in required.', 401, 'UNAUTHORIZED');
  }

  try {
    const db = getAdminFirestore();
    const member = await getMembership(db, session.userId);
    if (!member) {
      return jsonError('Approved membership is required to access this area.', 403, 'FORBIDDEN');
    }
    return jsonOk({ member });
  } catch (error) {
    return handleRouteError(error, 'Could not verify membership status.');
  }
}
