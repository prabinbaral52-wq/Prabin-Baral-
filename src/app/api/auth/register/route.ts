import { RegisterInputSchema } from '@/lib/auth/schema';
import { registerUser } from '@/lib/auth/service';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { getClientIp, handleRouteError, jsonError, jsonOk } from '@/lib/server/api';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { attachSessionCookie, createSessionToken, requireSameOrigin } from '@/lib/server/session';

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) {
    return jsonError('Invalid request origin.', 403, 'FORBIDDEN_ORIGIN');
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError('Invalid JSON payload.', 400, 'BAD_JSON');
  }

  const parsed = RegisterInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Please check your registration details.';
    return jsonError(firstIssue, 400, 'VALIDATION_ERROR');
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return jsonError('Invalid registration request.', 400, 'VALIDATION_ERROR');
  }

  try {
    const db = getAdminFirestore();
    const ip = getClientIp(request);
    const rate = await checkRateLimit(db, `auth-register:${ip}`, 10, 60 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        `Too many registration attempts. Please try again in ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
        429,
        'RATE_LIMITED',
      );
    }

    const result = await registerUser(db, parsed.data);
    if (!result.ok) {
      if (result.reason === 'ALREADY_EXISTS') {
        return jsonError(
          'An account with this phone number already exists. Please sign in with your PIN.',
          409,
          'ACCOUNT_EXISTS',
        );
      }
      return jsonError('Enter a valid phone number.', 400, 'INVALID_PHONE');
    }

    const token = createSessionToken({
      userId: result.user.userId,
      phone: result.user.phone,
      fullName: result.user.fullName,
    });
    const response = jsonOk({ user: result.user, member: null }, 201);
    attachSessionCookie(response, token, request);
    return response;
  } catch (error) {
    return handleRouteError(error, 'Could not complete registration.');
  }
}
