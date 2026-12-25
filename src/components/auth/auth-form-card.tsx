'use client';

import { useState, type FormEvent } from 'react';
import { useAuth, type AuthModalTab } from './auth-provider';

type CardMode = AuthModalTab | 'forgot-request' | 'forgot-verify';

export function AuthFormCard({
  initialTab = 'login',
  onSuccess,
}: {
  initialTab?: AuthModalTab;
  onSuccess?: () => void;
}) {
  const { busy, error, clearError, login, register, requestPinReset, resetPin } = useAuth();
  const [mode, setMode] = useState<CardMode>(initialTab);
  const [resetPhone, setResetPhone] = useState('');
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  function switchMode(next: CardMode) {
    clearError();
    setResetNotice(null);
    setMode(next);
  }

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const phone = String(formData.get('phone') ?? '');
    const pin = String(formData.get('pin') ?? '');

    if (mode === 'login') {
      const ok = await login({ phone, pin });
      if (ok) onSuccess?.();
      return;
    }

    const fullName = String(formData.get('fullName') ?? '');
    const website = String(formData.get('website') ?? '');
    const ok = await register({ fullName, phone, pin, website });
    if (ok) onSuccess?.();
  }

  async function handleForgotRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const phone = String(formData.get('phone') ?? '');
    const website = String(formData.get('website') ?? '');
    const result = await requestPinReset({ phone, website });
    if (result.ok) {
      setResetPhone(phone);
      setResetNotice(
        result.message ||
          'If an account matches this number, a 6-digit reset code has been issued.',
      );
      setMode('forgot-verify');
    }
  }

  async function handleForgotVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const code = String(formData.get('code') ?? '');
    const newPin = String(formData.get('newPin') ?? '');
    const ok = await resetPin({ phone: resetPhone, code, newPin });
    if (ok) {
      onSuccess?.();
    }
  }

  if (mode === 'forgot-request') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-serif text-lg text-deep-navy">Reset your PIN</h3>
          <button
            type="button"
            onClick={() => switchMode('login')}
            className="text-xs font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4"
          >
            Back to sign in
          </button>
        </div>

        <form className="space-y-4" onSubmit={(event) => void handleForgotRequest(event)}>
          <div>
            <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="reset-phone">
              Registered phone number
            </label>
            <input
              id="reset-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={24}
              required
              defaultValue={resetPhone}
              placeholder="98XXXXXXXX or +977..."
              className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-sm text-charcoal focus:border-deep-navy"
            />
            <p className="mt-1 text-xs text-charcoal/70">
              We will send a 6-digit verification code valid for 10 minutes.
            </p>
          </div>

          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          {error && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? 'Sending code…' : 'Send 6-digit reset code'}
          </button>
        </form>
      </div>
    );
  }

  if (mode === 'forgot-verify') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-serif text-lg text-deep-navy">Enter reset code</h3>
          <button
            type="button"
            onClick={() => switchMode('login')}
            className="text-xs font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4"
          >
            Back to sign in
          </button>
        </div>

        {resetNotice && (
          <p className="rounded-md border border-champagne-gold/50 bg-ivory px-3 py-2.5 text-xs leading-relaxed text-deep-navy">
            {resetNotice}
          </p>
        )}

        <form className="space-y-4" onSubmit={(event) => void handleForgotVerify(event)}>
          <div>
            <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="reset-code">
              6-digit reset code
            </label>
            <input
              id="reset-code"
              name="code"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              minLength={6}
              maxLength={6}
              autoComplete="one-time-code"
              required
              placeholder="123456"
              className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-sm tracking-widest text-charcoal focus:border-deep-navy"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="reset-newPin">
              New 4–6 digit PIN
            </label>
            <input
              id="reset-newPin"
              name="newPin"
              type="password"
              inputMode="numeric"
              pattern="\d{4,6}"
              minLength={4}
              maxLength={6}
              autoComplete="new-password"
              required
              placeholder="••••"
              className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-sm tracking-widest text-charcoal focus:border-deep-navy"
            />
          </div>

          {error && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? 'Updating PIN…' : 'Update PIN & sign in'}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => switchMode('forgot-request')}
            className="w-full text-center text-xs font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4"
          >
            Send a new code
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-md border border-champagne-gold/40 bg-ivory p-1">
        <button
          type="button"
          onClick={() => switchMode('login')}
          className={`rounded px-3 py-2 text-sm font-medium transition ${
            mode === 'login'
              ? 'bg-deep-navy text-warm-white'
              : 'text-deep-navy hover:bg-warm-white/80'
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => switchMode('register')}
          className={`rounded px-3 py-2 text-sm font-medium transition ${
            mode === 'register'
              ? 'bg-deep-navy text-warm-white'
              : 'text-deep-navy hover:bg-warm-white/80'
          }`}
        >
          Create account
        </button>
      </div>

      <form className="space-y-4" onSubmit={(event) => void handleAuthSubmit(event)}>
        {mode === 'register' && (
          <div>
            <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="auth-fullName">
              Full name
            </label>
            <input
              id="auth-fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              maxLength={100}
              required
              placeholder="e.g., Aarav Sharma"
              className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-sm text-charcoal focus:border-deep-navy"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="auth-phone">
            Phone number (WhatsApp)
          </label>
          <input
            id="auth-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={24}
            required
            placeholder="98XXXXXXXX or +977..."
            className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-sm text-charcoal focus:border-deep-navy"
          />
          <p className="mt-1 text-xs text-charcoal/70">
            10-digit Nepali mobile numbers automatically normalize to +977.
          </p>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label className="block text-sm font-medium text-deep-navy" htmlFor="auth-pin">
              {mode === 'register' ? 'Create a 4–6 digit PIN' : 'Your 4–6 digit PIN'}
            </label>
            {mode === 'login' && (
              <button
                type="button"
                onClick={() => switchMode('forgot-request')}
                className="text-xs font-medium text-deep-navy underline decoration-champagne-gold underline-offset-4"
              >
                Forgot PIN?
              </button>
            )}
          </div>
          <input
            id="auth-pin"
            name="pin"
            type="password"
            inputMode="numeric"
            pattern="\d{4,6}"
            minLength={4}
            maxLength={6}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
            placeholder="••••"
            className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-sm tracking-widest text-charcoal focus:border-deep-navy"
          />
          <p className="mt-1 text-xs text-charcoal/70">
            Protects your private application status and member access without SMS fees.
          </p>
        </div>

        {mode === 'register' && (
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
        )}

        {error && (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy
            ? mode === 'register'
              ? 'Creating account…'
              : 'Signing in…'
            : mode === 'register'
              ? 'Create account & continue'
              : 'Sign in with phone & PIN'}
        </button>
      </form>
    </div>
  );
}
