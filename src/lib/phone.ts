export interface NormalizedPhone {
  e164: string;
  digits: string;
  userId: string;
}

export function normalizePhoneNumber(raw: string): NormalizedPhone | null {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.trim().replace(/[\s\-().]/g, '');
  if (!cleaned) return null;

  if (cleaned.startsWith('00')) {
    cleaned = `+${cleaned.slice(2)}`;
  }

  // Handle Nepal 10-digit mobile numbers (97XXXXXXXX / 98XXXXXXXX) or 0-prefixed local format
  if (/^0?9[678]\d{8}$/.test(cleaned)) {
    const localTen = cleaned.startsWith('0') ? cleaned.slice(1) : cleaned;
    const digits = `977${localTen}`;
    return {
      e164: `+${digits}`,
      digits,
      userId: `u_${digits}`,
    };
  }

  // Handle Nepal digits provided without leading + (e.g., 9779763332571)
  if (/^9779[678]\d{8}$/.test(cleaned)) {
    return {
      e164: `+${cleaned}`,
      digits: cleaned,
      userId: `u_${cleaned}`,
    };
  }

  // Standard E.164 international format (+ followed by 8 to 15 digits, non-zero country code)
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) {
    const digits = cleaned.slice(1);
    return {
      e164: cleaned,
      digits,
      userId: `u_${digits}`,
    };
  }

  return null;
}

export function buildWhatsAppUrl(phoneDigitsOrRaw: string, message?: string): string | null {
  const cleaned = phoneDigitsOrRaw.trim();
  const normalized =
    normalizePhoneNumber(cleaned) ??
    (/^\d{8,15}$/.test(cleaned) ? normalizePhoneNumber(`+${cleaned}`) : null);
  const digits = normalized?.digits;
  if (!digits || !/^[1-9]\d{7,14}$/.test(digits)) return null;

  const base = `https://wa.me/${digits}`;
  if (!message || !message.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim().slice(0, 1000))}`;
}
