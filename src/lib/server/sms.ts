import 'server-only';

export type SmsProvider = 'aakash' | 'sparrow' | 'twilio';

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

export function getSmsProvider(): SmsProvider | null {
  if (cleanEnv(process.env.AAKASH_SMS_TOKEN)) return 'aakash';
  if (cleanEnv(process.env.SPARROW_SMS_TOKEN) && cleanEnv(process.env.SPARROW_SMS_FROM)) {
    return 'sparrow';
  }
  if (
    cleanEnv(process.env.TWILIO_ACCOUNT_SID) &&
    cleanEnv(process.env.TWILIO_AUTH_TOKEN) &&
    cleanEnv(process.env.TWILIO_FROM_NUMBER)
  ) {
    return 'twilio';
  }
  return null;
}

export function isSmsConfigured(): boolean {
  return getSmsProvider() !== null;
}

export function toNepalLocalNumber(phoneDigits: string): string {
  const digits = phoneDigits.replace(/\D/g, '');
  if (/^977(9[678]\d{8})$/.test(digits)) {
    return digits.slice(3);
  }
  return digits;
}

export async function sendResetOtpSms(params: {
  phone: string;
  phoneDigits: string;
  code: string;
}): Promise<{ sent: boolean; provider: SmsProvider | null }> {
  const provider = getSmsProvider();
  if (!provider) {
    return { sent: false, provider: null };
  }

  const text = `Your FRSIC PIN reset code is ${params.code}. It expires in 10 minutes. Do not share this code with anyone.`;

  try {
    if (provider === 'aakash') {
      const token = cleanEnv(process.env.AAKASH_SMS_TOKEN)!;
      const body = new URLSearchParams({
        auth_token: token,
        to: toNepalLocalNumber(params.phoneDigits),
        text,
      });
      const response = await fetch('https://sms.aakashsms.com/sms/v3/send', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        console.error(`[sms] Aakash SMS HTTP ${response.status}`);
        return { sent: false, provider };
      }
      const data = (await response.json().catch(() => ({}))) as { error?: boolean };
      if (data.error) {
        console.error('[sms] Aakash SMS rejected request');
        return { sent: false, provider };
      }
      return { sent: true, provider };
    }

    if (provider === 'sparrow') {
      const token = cleanEnv(process.env.SPARROW_SMS_TOKEN)!;
      const from = cleanEnv(process.env.SPARROW_SMS_FROM)!;
      const body = new URLSearchParams({
        token,
        from,
        to: toNepalLocalNumber(params.phoneDigits),
        text,
      });
      const response = await fetch('https://api.sparrowsms.com/v2/sms/', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        console.error(`[sms] Sparrow SMS HTTP ${response.status}`);
        return { sent: false, provider };
      }
      return { sent: true, provider };
    }

    // Twilio
    const accountSid = cleanEnv(process.env.TWILIO_ACCOUNT_SID)!;
    const authToken = cleanEnv(process.env.TWILIO_AUTH_TOKEN)!;
    const fromNumber = cleanEnv(process.env.TWILIO_FROM_NUMBER)!;
    const authHeader = Buffer.from(`${accountSid}:${authToken}`, 'utf8').toString('base64');
    const body = new URLSearchParams({
      To: params.phone,
      From: fromNumber,
      Body: text,
    });
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`,
      {
        method: 'POST',
        headers: {
          authorization: `Basic ${authHeader}`,
          'content-type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!response.ok) {
      console.error(`[sms] Twilio HTTP ${response.status}`);
      return { sent: false, provider };
    }
    return { sent: true, provider };
  } catch (error) {
    console.error(`[sms] ${provider} delivery error`, error);
    return { sent: false, provider };
  }
}
