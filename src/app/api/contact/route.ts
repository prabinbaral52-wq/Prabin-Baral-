import { ContactInputSchema } from '@/lib/contact/schema';
import { submitContactMessage } from '@/lib/contact/service';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { getClientIp, handleRouteError, jsonError, jsonOk } from '@/lib/server/api';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { requireSameOrigin } from '@/lib/server/session';
import { sendContactTelegramAlert } from '@/lib/server/telegram';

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

  const parsed = ContactInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Please complete all required contact fields.';
    return jsonError(firstIssue, 400, 'VALIDATION_ERROR');
  }

  // Silently drop bot honeypot submissions
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return jsonOk({ referenceId: 'CONTACT-RECEIVED', notified: false }, 201);
  }

  try {
    const db = getAdminFirestore();
    const ip = getClientIp(request);
    const rate = await checkRateLimit(db, `contact:${ip}`, 5, 60 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        `Too many messages submitted recently. Please try again in ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
        429,
        'RATE_LIMITED',
      );
    }

    const saved = await submitContactMessage(db, parsed.data);
    const notified = await sendContactTelegramAlert({
      referenceId: saved.referenceId,
      name: parsed.data.name,
      phone: saved.phone,
      phoneDigits: saved.phoneDigits,
      email: saved.email || undefined,
      category: parsed.data.category,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    return jsonOk({ referenceId: saved.referenceId, notified }, 201);
  } catch (error) {
    return handleRouteError(error, 'The contact message could not be saved.');
  }
}
