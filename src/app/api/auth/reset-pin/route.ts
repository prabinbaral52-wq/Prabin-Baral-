import { ResetPinInputSchema } from '@/lib/auth/schema';
import { verifyAndResetPin } from '@/lib/auth/service';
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

  const parsed = ResetPinInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Enter your phone number, 6-digit code, and new PIN.';
    return jsonError(firstIssue, 400, 'VALIDATION_ERROR');
  }

  const normalized = normalizePhoneNumber(parsed.data.phone);
  if (!normalized) {
    return jsonError('Enter a valid phone number.', 400, 'INVALID_PHONE');
  }

  try {
    const db = getAdminFirestore();
    const ip = getClientIp(request);

    const ipRate = await checkRateLimit(db, `reset-ip:${ip}`, 15, 15 * 60 * 1000);
    if (!ipRate.allowed) {
      return jsonError(
        `Too many reset attempts. Please wait ${Math.ceil(ipRate.retryAfterSeconds / 60)} minute(s).`,
        429,
        'RATE_LIMITED',
      );
    }

    const result = await verifyAndResetPin(db, parsed.data);
    if (!result.ok) {
      if (result.reason === 'TOO_MANY_ATTEMPTS') {
        return jsonError(
          'Too many incorrect reset codes. Request a new reset code to try again.',
          429,
          'TOO_MANY_ATTEMPTS',
        );
      }
      return jsonError('Invalid or expired 6-digit reset code.', 400, 'INVALID_OR_EXPIRED');
    }

    await resetRateLimit(db, `auth-pin:${normalized.userId}`);
    const member = await getMembership(db, result.user.userId);

    const token = createSessionToken({
      userId: result.user.userId,
      phone: result.user.phone,
      fullName: result.user.fullName,
    });
    const response = jsonOk({ user: result.user, member });
    attachSessionCookie(response, token, request);
    return response;
  } catch (error) {
    return handleRouteError(error, 'Could not reset PIN.');
  }
}
