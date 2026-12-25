import { ForgotPinInputSchema } from '@/lib/auth/schema';
import { requestPinReset } from '@/lib/auth/service';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { normalizePhoneNumber } from '@/lib/phone';
import { getClientIp, handleRouteError, jsonError, jsonOk } from '@/lib/server/api';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { requireSameOrigin } from '@/lib/server/session';
import { isSmsConfigured, sendResetOtpSms } from '@/lib/server/sms';
import { sendPinResetTelegramAlert } from '@/lib/server/telegram';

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

  const parsed = ForgotPinInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Enter a valid phone number.';
    return jsonError(firstIssue, 400, 'VALIDATION_ERROR');
  }

  const smsConfigured = isSmsConfigured();

  // Drop bot honeypot requests silently without touching DB or SMS credits
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return jsonOk({
      ok: true,
      deliveryMethod: smsConfigured ? 'sms' : 'whatsapp-admin',
      message: 'If an account exists for this phone number, a 6-digit reset code has been issued.',
    });
  }

  const normalized = normalizePhoneNumber(parsed.data.phone);
  if (!normalized) {
    return jsonError('Enter a valid phone number.', 400, 'INVALID_PHONE');
  }

  try {
    const db = getAdminFirestore();
    const ip = getClientIp(request);

    const ipRate = await checkRateLimit(db, `forgot-ip:${ip}`, 10, 60 * 60 * 1000);
    if (!ipRate.allowed) {
      return jsonError(
        `Too many reset requests from this network. Please wait ${Math.ceil(ipRate.retryAfterSeconds / 60)} minute(s).`,
        429,
        'RATE_LIMITED',
      );
    }

    const phoneRate = await checkRateLimit(db, `forgot-phone:${normalized.userId}`, 3, 60 * 60 * 1000);
    if (!phoneRate.allowed) {
      return jsonError(
        `Too many reset requests for this number. Please try again in ${Math.ceil(phoneRate.retryAfterSeconds / 60)} minute(s).`,
        429,
        'RATE_LIMITED',
      );
    }

    const reset = await requestPinReset(db, parsed.data.phone);
    if (reset.found) {
      if (smsConfigured) {
        const smsResult = await sendResetOtpSms({
          phone: reset.user.phone,
          phoneDigits: reset.user.phoneDigits,
          code: reset.code,
        });
        if (!smsResult.sent) {
          // If SMS delivery unexpectedly fails, notify admin Telegram with WhatsApp fallback so the user is never stranded
          await sendPinResetTelegramAlert({
            fullName: reset.user.fullName,
            phone: reset.user.phone,
            phoneDigits: reset.user.phoneDigits,
            code: reset.code,
          });
        }
      } else {
        await sendPinResetTelegramAlert({
          fullName: reset.user.fullName,
          phone: reset.user.phone,
          phoneDigits: reset.user.phoneDigits,
          code: reset.code,
        });
      }
    }

    return jsonOk({
      ok: true,
      deliveryMethod: smsConfigured ? 'sms' : 'whatsapp-admin',
      message: smsConfigured
        ? 'If an account matches this number, a 6-digit reset code has been sent via SMS.'
        : 'If an account matches this number, a 6-digit reset code has been forwarded to Prabin to send to your WhatsApp.',
    });
  } catch (error) {
    return handleRouteError(error, 'Could not start PIN reset.');
  }
}
