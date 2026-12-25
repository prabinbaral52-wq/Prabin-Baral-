import { afterEach, describe, expect, it } from 'vitest';
import {
  buildContactTelegramMessage,
  buildMembershipDecisionTelegramMessage,
  buildMembershipTelegramMessage,
  escapeTelegramHtml,
  isAuthorizedTelegramChat,
  verifyTelegramWebhookSecret,
} from './telegram';

describe('Telegram notifications, escaping, and webhook security', () => {
  const originalSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const originalChatId = process.env.ADMIN_TELEGRAM_CHAT_ID;

  afterEach(() => {
    process.env.TELEGRAM_WEBHOOK_SECRET = originalSecret;
    process.env.ADMIN_TELEGRAM_CHAT_ID = originalChatId;
  });

  it('escapes HTML entities in untrusted user text', () => {
    expect(escapeTelegramHtml('<script>alert("x")</script> & >')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &gt;',
    );
  });

  it('builds contact alert with escaped body and WhatsApp reply button', () => {
    const msg = buildContactTelegramMessage({
      referenceId: 'CONTACT-2026-AABBCCDD11',
      name: 'Ram <Test>',
      phone: '+9779800000001',
      phoneDigits: '9779800000001',
      category: 'Research',
      subject: 'Question',
      message: 'Hello & inquiry',
    });

    expect(msg.text).toContain('Ram &lt;Test&gt;');
    expect(msg.inlineKeyboard[0]?.[0]?.url).toContain('https://wa.me/9779800000001?text=');
  });

  it('builds membership alert with Approve, Decline, and WhatsApp buttons', () => {
    const msg = buildMembershipTelegramMessage({
      referenceId: 'FRSIC-2026-1122334455',
      fullName: 'Sita Sharma',
      phone: '+9779811111111',
      phoneDigits: '9779811111111',
      academicLevel: 'Grade 12',
      school: 'Vinayak Siddha College',
      researchInterests: 'Physics',
      skills: '',
      motivation: 'Curious about field research.',
      availability: 'Weekends',
    });

    expect(msg.inlineKeyboard[0]?.[0]?.callback_data).toBe('app:approve:FRSIC-2026-1122334455');
    expect(msg.inlineKeyboard[0]?.[1]?.callback_data).toBe('app:decline:FRSIC-2026-1122334455');
    expect(msg.inlineKeyboard[1]?.[0]?.url).toContain('https://wa.me/9779811111111?text=');
  });

  it('builds decision update message with WhatsApp decision notice button', () => {
    const decision = buildMembershipDecisionTelegramMessage({
      referenceId: 'FRSIC-2026-1122334455',
      fullName: 'Sita Sharma',
      phone: '+9779811111111',
      phoneDigits: '9779811111111',
      status: 'Approved',
    });

    expect(decision.text).toContain('APPROVED');
    expect(decision.inlineKeyboard[0]?.[0]?.text).toBe('Send Approved Notice on WhatsApp');
    expect(decision.inlineKeyboard[0]?.[0]?.url).toContain('https://wa.me/9779811111111?text=');
  });

  it('verifies webhook secret header and authorized chat ID strictly', () => {
    process.env.TELEGRAM_WEBHOOK_SECRET = 'super-secret-token';
    process.env.ADMIN_TELEGRAM_CHAT_ID = '123456789';

    const validReq = new Request('https://prabin-baral.vercel.app/api/telegram/webhook', {
      method: 'POST',
      headers: { 'x-telegram-bot-api-secret-token': 'super-secret-token' },
    });
    const badReq = new Request('https://prabin-baral.vercel.app/api/telegram/webhook', {
      method: 'POST',
      headers: { 'x-telegram-bot-api-secret-token': 'wrong-token' },
    });

    expect(verifyTelegramWebhookSecret(validReq)).toBe(true);
    expect(verifyTelegramWebhookSecret(badReq)).toBe(false);
    expect(isAuthorizedTelegramChat(123456789)).toBe(true);
    expect(isAuthorizedTelegramChat('999999999')).toBe(false);
  });

  it('builds PIN reset alert with WhatsApp relay button', async () => {
    const { buildPinResetTelegramMessage } = await import('./telegram');
    const msg = buildPinResetTelegramMessage({
      fullName: 'Aarav <Test>',
      phone: '+9779800000001',
      phoneDigits: '9779800000001',
      code: '482910',
    });

    expect(msg.text).toContain('Aarav &lt;Test&gt;');
    expect(msg.text).toContain('<code>482910</code>');
    expect(msg.inlineKeyboard[0]?.[0]?.text).toBe('Send Reset Code on WhatsApp');
    expect(msg.inlineKeyboard[0]?.[0]?.url).toContain('482910');
  });
});
