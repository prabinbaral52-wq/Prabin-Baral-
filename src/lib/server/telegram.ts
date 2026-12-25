import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import { buildWhatsAppUrl } from '@/lib/phone';

export function escapeTelegramHtml(input: string): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanEnv(raw: string | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value || null;
}

export function getTelegramConfig() {
  let botToken = cleanEnv(process.env.TELEGRAM_BOT_TOKEN);
  if (botToken && /^bot\d+:/i.test(botToken)) {
    botToken = botToken.slice(3);
  }
  const adminChatId = cleanEnv(process.env.ADMIN_TELEGRAM_CHAT_ID);
  const webhookSecret = cleanEnv(process.env.TELEGRAM_WEBHOOK_SECRET);
  return {
    botToken,
    adminChatId,
    webhookSecret,
    configured: Boolean(botToken && adminChatId),
  };
}

export function verifyTelegramWebhookSecret(request: Request): boolean {
  const { webhookSecret: expected } = getTelegramConfig();
  const provided = request.headers.get('x-telegram-bot-api-secret-token')?.trim();
  if (!expected || !provided) return false;
  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(expectedBuf, providedBuf);
}

export function isAuthorizedTelegramChat(chatId: number | string | undefined | null): boolean {
  const { adminChatId: expected } = getTelegramConfig();
  if (!expected || chatId === undefined || chatId === null) return false;
  return String(chatId).trim() === expected;
}

export interface ContactAlertData {
  referenceId: string;
  name: string;
  phone: string;
  phoneDigits: string;
  email?: string;
  category: string;
  subject: string;
  message: string;
}

export interface MembershipAlertData {
  referenceId: string;
  fullName: string;
  phone: string;
  phoneDigits: string;
  academicLevel: string;
  school: string;
  researchInterests: string;
  skills: string;
  motivation: string;
  availability: string;
}

type InlineButton = { text: string; url?: string; callback_data?: string };

export function buildContactTelegramMessage(data: ContactAlertData): {
  text: string;
  inlineKeyboard: InlineButton[][];
} {
  const lines = [
    `<b>New Contact Inquiry</b>`,
    `<b>Ref:</b> <code>${escapeTelegramHtml(data.referenceId)}</code>`,
    `<b>Name:</b> ${escapeTelegramHtml(data.name)}`,
    `<b>Phone:</b> ${escapeTelegramHtml(data.phone)}`,
  ];
  if (data.email) {
    lines.push(`<b>Email:</b> ${escapeTelegramHtml(data.email)}`);
  }
  lines.push(
    `<b>Category:</b> ${escapeTelegramHtml(data.category)}`,
    `<b>Subject:</b> ${escapeTelegramHtml(data.subject)}`,
    '',
    escapeTelegramHtml(data.message.slice(0, 2000)),
  );

  const waUrl = buildWhatsAppUrl(
    data.phoneDigits,
    `Hi ${data.name}, thank you for contacting FRSIC (${data.referenceId} — "${data.subject}"). `,
  );

  const inlineKeyboard: InlineButton[][] = waUrl
    ? [[{ text: 'Reply on WhatsApp', url: waUrl }]]
    : [];

  return { text: lines.join('\n'), inlineKeyboard };
}

export function buildMembershipTelegramMessage(data: MembershipAlertData): {
  text: string;
  inlineKeyboard: InlineButton[][];
} {
  const lines = [
    `<b>New FRSIC Membership Application</b>`,
    `<b>Ref:</b> <code>${escapeTelegramHtml(data.referenceId)}</code>`,
    `<b>Name:</b> ${escapeTelegramHtml(data.fullName)}`,
    `<b>Phone:</b> ${escapeTelegramHtml(data.phone)}`,
    `<b>Level:</b> ${escapeTelegramHtml(data.academicLevel)}`,
    `<b>School:</b> ${escapeTelegramHtml(data.school)}`,
    '',
    `<b>Interests:</b> ${escapeTelegramHtml(data.researchInterests.slice(0, 700))}`,
    `<b>Skills:</b> ${escapeTelegramHtml((data.skills || 'Not provided').slice(0, 500))}`,
    `<b>Motivation:</b> ${escapeTelegramHtml(data.motivation.slice(0, 900))}`,
    `<b>Availability:</b> ${escapeTelegramHtml(data.availability.slice(0, 300))}`,
  ];

  const waUrl = buildWhatsAppUrl(
    data.phoneDigits,
    `Hi ${data.fullName}, thank you for submitting your FRSIC membership application (${data.referenceId}). `,
  );

  const inlineKeyboard: InlineButton[][] = [
    [
      { text: 'Approve', callback_data: `app:approve:${data.referenceId}` },
      { text: 'Decline', callback_data: `app:decline:${data.referenceId}` },
    ],
  ];
  if (waUrl) {
    inlineKeyboard.push([{ text: 'Chat on WhatsApp', url: waUrl }]);
  }

  return { text: lines.join('\n'), inlineKeyboard };
}

export function buildMembershipDecisionTelegramMessage(params: {
  referenceId: string;
  fullName: string;
  phone: string;
  phoneDigits: string;
  status: 'Approved' | 'Declined';
  note?: string;
}): {
  text: string;
  inlineKeyboard: InlineButton[][];
} {
  const statusLabel = params.status === 'Approved' ? 'APPROVED' : 'DECLINED';
  const lines = [
    `<b>Membership Decision: ${statusLabel}</b>`,
    `<b>Ref:</b> <code>${escapeTelegramHtml(params.referenceId)}</code>`,
    `<b>Applicant:</b> ${escapeTelegramHtml(params.fullName)}`,
    `<b>Phone:</b> ${escapeTelegramHtml(params.phone)}`,
  ];
  if (params.note) {
    lines.push(`<i>${escapeTelegramHtml(params.note)}</i>`);
  }

  const decisionMsg =
    params.status === 'Approved'
      ? `Hello ${params.fullName}, congratulations! Your FRSIC membership application (${params.referenceId}) has been Approved. You can now open the Member Area on the website using your phone number and PIN.`
      : `Hello ${params.fullName}, thank you for your interest in FRSIC (${params.referenceId}). Your current application has been Declined for now. Feel free to reach out if you have any questions.`;

  const waUrl = buildWhatsAppUrl(params.phoneDigits, decisionMsg);
  const inlineKeyboard: InlineButton[][] = waUrl
    ? [[{ text: `Send ${params.status} Notice on WhatsApp`, url: waUrl }]]
    : [];

  return { text: lines.join('\n'), inlineKeyboard };
}

async function callTelegramApi(
  botToken: string,
  method: string,
  body: Record<string, unknown>,
): Promise<boolean> {
  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error(`[telegram] ${method} failed (${response.status}): ${detail.slice(0, 300)}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`[telegram] ${method} error`, error);
    return false;
  }
}

export async function sendContactTelegramAlert(data: ContactAlertData): Promise<boolean> {
  const { botToken, adminChatId } = getTelegramConfig();
  if (!botToken || !adminChatId) {
    console.warn('[telegram] Contact alert skipped: TELEGRAM_BOT_TOKEN or ADMIN_TELEGRAM_CHAT_ID is not set.');
    return false;
  }
  const { text, inlineKeyboard } = buildContactTelegramMessage(data);
  return callTelegramApi(botToken, 'sendMessage', {
    chat_id: adminChatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: { inline_keyboard: inlineKeyboard },
  });
}

export async function sendMembershipTelegramAlert(data: MembershipAlertData): Promise<boolean> {
  const { botToken, adminChatId } = getTelegramConfig();
  if (!botToken || !adminChatId) {
    console.warn('[telegram] Membership alert skipped: TELEGRAM_BOT_TOKEN or ADMIN_TELEGRAM_CHAT_ID is not set.');
    return false;
  }
  const { text, inlineKeyboard } = buildMembershipTelegramMessage(data);
  return callTelegramApi(botToken, 'sendMessage', {
    chat_id: adminChatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: { inline_keyboard: inlineKeyboard },
  });
}

export async function answerTelegramCallback(
  callbackQueryId: string,
  text: string,
  showAlert = false,
): Promise<boolean> {
  const { botToken } = getTelegramConfig();
  if (!botToken) return false;
  return callTelegramApi(botToken, 'answerCallbackQuery', {
    callback_query_id: callbackQueryId,
    text,
    show_alert: showAlert,
  });
}

export async function editTelegramMessageDecision(params: {
  chatId: number | string;
  messageId: number;
  referenceId: string;
  fullName: string;
  phone: string;
  phoneDigits: string;
  status: 'Approved' | 'Declined';
  note?: string;
}): Promise<boolean> {
  const { botToken } = getTelegramConfig();
  if (!botToken) return false;
  const { text, inlineKeyboard } = buildMembershipDecisionTelegramMessage(params);
  return callTelegramApi(botToken, 'editMessageText', {
    chat_id: params.chatId,
    message_id: params.messageId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: { inline_keyboard: inlineKeyboard },
  });
}

export function buildPinResetTelegramMessage(params: {
  fullName: string;
  phone: string;
  phoneDigits: string;
  code: string;
}): {
  text: string;
  inlineKeyboard: InlineButton[][];
} {
  const lines = [
    `<b>PIN Reset Request</b>`,
    `<b>Name:</b> ${escapeTelegramHtml(params.fullName)}`,
    `<b>Phone:</b> ${escapeTelegramHtml(params.phone)}`,
    `<b>6-Digit Code:</b> <code>${escapeTelegramHtml(params.code)}</code>`,
    `<i>Expires in 10 minutes. Tap below to send this code to the user on WhatsApp.</i>`,
  ];

  const waUrl = buildWhatsAppUrl(
    params.phoneDigits,
    `Hello ${params.fullName}, your FRSIC PIN reset code is ${params.code}. It expires in 10 minutes. Please do not share it with anyone.`,
  );

  const inlineKeyboard: InlineButton[][] = waUrl
    ? [[{ text: 'Send Reset Code on WhatsApp', url: waUrl }]]
    : [];

  return { text: lines.join('\n'), inlineKeyboard };
}

export async function sendPinResetTelegramAlert(params: {
  fullName: string;
  phone: string;
  phoneDigits: string;
  code: string;
}): Promise<boolean> {
  const { botToken, adminChatId } = getTelegramConfig();
  if (!botToken || !adminChatId) {
    console.warn('[telegram] PIN reset alert skipped: TELEGRAM_BOT_TOKEN or ADMIN_TELEGRAM_CHAT_ID is not set.');
    return false;
  }
  const { text, inlineKeyboard } = buildPinResetTelegramMessage(params);
  return callTelegramApi(botToken, 'sendMessage', {
    chat_id: adminChatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: { inline_keyboard: inlineKeyboard },
  });
}
