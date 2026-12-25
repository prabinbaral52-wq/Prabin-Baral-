import { LoginInputSchema } from '@/lib/auth/schema';
import { authenticateUser } from '@/lib/auth/service';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { getMembership } from '@/lib/membership/service';
import { normalizePhoneNumber } from '@/lib/phone';
import { getClientIp, handleRouteError, jsonError, jsonOk } from '@/lib/server/api';
import { checkRateLimit, resetRateLimit } from '@/lib/server/rate-limit';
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

  const parsed = LoginInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Enter your phone number and PIN.';
    return jsonError(firstIssue, 400, 'VALIDATION_ERROR');
  }

  const normalized = normalizePhoneNumber(parsed.data.phone);
  if (!normalized) {
    return jsonError('Enter a valid phone number.', 400, 'INVALID_PHONE');
  }

  try {
    const db = getAdminFirestore();
    const ip = getClientIp(request);

    const ipRate = await checkRateLimit(db, `auth-login-ip:${ip}`, 25, 15 * 60 * 1000);
    if (!ipRate.allowed) {
      return jsonError(
        `Too many sign-in attempts from this network. Please wait ${Math.ceil(ipRate.retryAfterSeconds / 60)} minute(s).`,
        429,
        'RATE_LIMITED',
      );
    }

    const phoneRate = await checkRateLimit(db, `auth-pin:${normalized.userId}`, 5, 15 * 60 * 1000);
    if (!phoneRate.allowed) {
      return jsonError(
        `Too many incorrect PIN attempts for this number. Please try again in ${Math.ceil(phoneRate.retryAfterSeconds / 60)} minute(s).`,
        429,
        'RATE_LIMITED',
      );
    }

    const authResult = await authenticateUser(db, parsed.data);
    if (!authResult.ok) {
      return jsonError('Incorrect phone number or PIN.', 401, 'INVALID_CREDENTIALS');
    }

    await resetRateLimit(db, `auth-pin:${normalized.userId}`);
    const member = await getMembership(db, authResult.user.userId);

    const token = createSessionToken({
      userId: authResult.user.userId,
      phone: authResult.user.phone,
      fullName: authResult.user.fullName,
    });
    const response = jsonOk({ user: authResult.user, member });
    attachSessionCookie(response, token, request);
    return response;
  } catch (error) {
    return handleRouteError(error, 'Could not sign in.');
  }
}
