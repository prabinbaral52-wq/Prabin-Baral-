import { getAdminFirestore } from '@/lib/firebase/admin';
import { reviewApplicationFromTelegram } from '@/lib/membership/service';
import { handleRouteError, jsonError, jsonOk } from '@/lib/server/api';
import {
  answerTelegramCallback,
  editTelegramMessageDecision,
  isAuthorizedTelegramChat,
  verifyTelegramWebhookSecret,
} from '@/lib/server/telegram';

const CALLBACK_PATTERN = /^app:(approve|decline):(FRSIC-\d{4}-[A-F0-9]{10})$/;

interface TelegramUpdate {
  callback_query?: {
    id?: string;
    data?: string;
    from?: {
      id?: number;
      username?: string;
      first_name?: string;
    };
    message?: {
      message_id?: number;
      chat?: {
        id?: number;
      };
    };
  };
}

export async function POST(request: Request) {
  if (!verifyTelegramWebhookSecret(request)) {
    return jsonError('Unauthorized webhook call.', 401, 'INVALID_WEBHOOK_SECRET');
  }

  let update: TelegramUpdate;
  try {
    update = (await request.json()) as TelegramUpdate;
  } catch {
    return jsonOk({ ok: true });
  }

  const cb = update.callback_query;
  if (!cb || !cb.id) {
    return jsonOk({ ok: true });
  }

  const chatId = cb.message?.chat?.id ?? cb.from?.id;
  if (!isAuthorizedTelegramChat(chatId)) {
    await answerTelegramCallback(cb.id, 'Unauthorized Telegram chat.', true);
    return jsonOk({ ok: true });
  }

  const match = typeof cb.data === 'string' ? CALLBACK_PATTERN.exec(cb.data.trim()) : null;
  if (!match) {
    await answerTelegramCallback(cb.id, 'Unrecognized action.', true);
    return jsonOk({ ok: true });
  }

  const [, action, referenceId] = match;
  const decision: 'Approved' | 'Declined' = action === 'approve' ? 'Approved' : 'Declined';
  const reviewerLabel = cb.from?.username
    ? `telegram:@${cb.from.username}`
    : `telegram:${String(cb.from?.id ?? chatId ?? 'admin')}`;

  try {
    const db = getAdminFirestore();
    const result = await reviewApplicationFromTelegram(db, {
      referenceId,
      decision,
      reviewerLabel,
    });

    if (!result.ok) {
      if (result.reason === 'NOT_FOUND') {
        await answerTelegramCallback(cb.id, `Application ${referenceId} was not found.`, true);
        return jsonOk({ ok: true });
      }

      const currentStatus = result.currentStatus ?? 'Approved';
      await answerTelegramCallback(cb.id, `Already ${currentStatus}.`);
      if (
        cb.message?.message_id &&
        chatId !== undefined &&
        result.fullName &&
        result.phone &&
        result.phoneDigits
      ) {
        await editTelegramMessageDecision({
          chatId,
          messageId: cb.message.message_id,
          referenceId,
          fullName: result.fullName,
          phone: result.phone,
          phoneDigits: result.phoneDigits,
          status: currentStatus,
          note: `Decision already finalized as ${currentStatus}.`,
        });
      }
      return jsonOk({ ok: true });
    }

    await answerTelegramCallback(cb.id, `Application ${result.status}.`);
    if (cb.message?.message_id && chatId !== undefined) {
      await editTelegramMessageDecision({
        chatId,
        messageId: cb.message.message_id,
        referenceId,
        fullName: result.fullName,
        phone: result.phone,
        phoneDigits: result.phoneDigits,
        status: result.status,
        note: `Updated in database by ${reviewerLabel}.`,
      });
    }

    return jsonOk({ ok: true });
  } catch (error) {
    await answerTelegramCallback(cb.id, 'Database error while saving decision.', true).catch(
      () => undefined,
    );
    return handleRouteError(error, 'Failed to process Telegram callback.');
  }
}
