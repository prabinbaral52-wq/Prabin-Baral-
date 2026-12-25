import { getUserProfile } from '@/lib/auth/service';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { getMembership } from '@/lib/membership/service';
import { handleRouteError, jsonError, jsonOk } from '@/lib/server/api';
import {
  clearSessionCookie,
  readCookieFromRequest,
  requireSameOrigin,
  verifySessionToken,
} from '@/lib/server/session';

export async function GET(request: Request) {
  const token = readCookieFromRequest(request);
  const session = verifySessionToken(token);
  if (!session) {
    return jsonOk({ authenticated: false, user: null, member: null });
  }

  try {
    const db = getAdminFirestore();
    const user = await getUserProfile(db, session.userId);
    if (!user) {
      const response = jsonOk({ authenticated: false, user: null, member: null });
      clearSessionCookie(response, request);
      return response;
    }

    const member = await getMembership(db, user.userId);
    return jsonOk({ authenticated: true, user, member });
  } catch (error) {
    return handleRouteError(error, 'Could not load session.');
  }
}

export async function DELETE(request: Request) {
  if (!requireSameOrigin(request)) {
    return jsonError('Invalid request origin.', 403, 'FORBIDDEN_ORIGIN');
  }
  const response = jsonOk({ ok: true });
  clearSessionCookie(response, request);
  return response;
}
