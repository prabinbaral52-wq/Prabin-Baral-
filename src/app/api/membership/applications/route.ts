import { getUserProfile } from '@/lib/auth/service';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { ApplicationInputSchema } from '@/lib/membership/schema';
import { getMembership, getOwnApplication, submitApplication } from '@/lib/membership/service';
import { handleRouteError, jsonError, jsonOk } from '@/lib/server/api';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { readCookieFromRequest, requireSameOrigin, verifySessionToken } from '@/lib/server/session';
import { sendMembershipTelegramAlert } from '@/lib/server/telegram';

export async function GET(request: Request) {
  const session = verifySessionToken(readCookieFromRequest(request));
  if (!session) {
    return jsonError('Please sign in with your phone number and PIN first.', 401, 'UNAUTHORIZED');
  }

  try {
    const db = getAdminFirestore();
    const user = await getUserProfile(db, session.userId);
    if (!user) {
      return jsonError('Account not found. Please sign in again.', 401, 'UNAUTHORIZED');
    }

    const [application, member] = await Promise.all([
      getOwnApplication(db, user.userId),
      getMembership(db, user.userId),
    ]);

    return jsonOk({ application, member });
  } catch (error) {
    return handleRouteError(error, 'Could not load your application status.');
  }
}

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) {
    return jsonError('Invalid request origin.', 403, 'FORBIDDEN_ORIGIN');
  }

  const session = verifySessionToken(readCookieFromRequest(request));
  if (!session) {
    return jsonError('Please sign in with your phone number and PIN to submit an application.', 401, 'UNAUTHORIZED');
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError('Invalid JSON payload.', 400, 'BAD_JSON');
  }

  const parsed = ApplicationInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Please complete all required application fields.';
    return jsonError(firstIssue, 400, 'VALIDATION_ERROR');
  }

  try {
    const db = getAdminFirestore();
    const user = await getUserProfile(db, session.userId);
    if (!user) {
      return jsonError('Account not found. Please sign in again.', 401, 'UNAUTHORIZED');
    }

    const rate = await checkRateLimit(db, `apply:${user.userId}`, 5, 60 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError('Too many submission attempts. Please wait before trying again.', 429, 'RATE_LIMITED');
    }

    const result = await submitApplication(db, user, parsed.data);
    if (!result.ok) {
      return jsonError(
        `An application (${result.existingReferenceId}) is already on file for your phone number.`,
        409,
        'ALREADY_APPLIED',
      );
    }

    const notified = await sendMembershipTelegramAlert({
      referenceId: result.referenceId,
      fullName: user.fullName,
      phone: user.phone,
      phoneDigits: user.phoneDigits,
      academicLevel: parsed.data.academicLevel,
      school: parsed.data.school,
      researchInterests: parsed.data.researchInterests,
      skills: parsed.data.skills,
      motivation: parsed.data.motivation,
      availability: parsed.data.availability,
    });

    return jsonOk(
      {
        referenceId: result.referenceId,
        status: 'Submitted',
        notified,
      },
      201,
    );
  } catch (error) {
    return handleRouteError(error, 'The application could not be submitted.');
  }
}
