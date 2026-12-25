import { afterEach, describe, expect, it } from 'vitest';
import { getSmsProvider, isSmsConfigured, toNepalLocalNumber } from './sms';

describe('SMS provider configuration and Nepal number conversion', () => {
  const envBackup = {
    AAKASH_SMS_TOKEN: process.env.AAKASH_SMS_TOKEN,
    SPARROW_SMS_TOKEN: process.env.SPARROW_SMS_TOKEN,
    SPARROW_SMS_FROM: process.env.SPARROW_SMS_FROM,
    TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
    TWILIO_FROM_NUMBER: process.env.TWILIO_FROM_NUMBER,
  };

  afterEach(() => {
    Object.entries(envBackup).forEach(([key, val]) => {
      if (val === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = val;
      }
    });
  });

  it('converts 977-prefixed Nepali numbers to 10-digit local format for Nepali gateways', () => {
    expect(toNepalLocalNumber('9779763332571')).toBe('9763332571');
    expect(toNepalLocalNumber('9779841234567')).toBe('9841234567');
    expect(toNepalLocalNumber('14155550199')).toBe('14155550199');
  });

  it('detects configured SMS providers without false positives', () => {
    delete process.env.AAKASH_SMS_TOKEN;
    delete process.env.SPARROW_SMS_TOKEN;
    delete process.env.SPARROW_SMS_FROM;
    delete process.env.TWILIO_ACCOUNT_SID;
    delete process.env.TWILIO_AUTH_TOKEN;
    delete process.env.TWILIO_FROM_NUMBER;
    expect(isSmsConfigured()).toBe(false);
    expect(getSmsProvider()).toBeNull();

    process.env.AAKASH_SMS_TOKEN = 'test-aakash-token';
    expect(isSmsConfigured()).toBe(true);
    expect(getSmsProvider()).toBe('aakash');

    delete process.env.AAKASH_SMS_TOKEN;
    process.env.SPARROW_SMS_TOKEN = 'sparrow-token';
    expect(getSmsProvider()).toBeNull();
    process.env.SPARROW_SMS_FROM = 'FRSIC';
    expect(getSmsProvider()).toBe('sparrow');
  });
});
