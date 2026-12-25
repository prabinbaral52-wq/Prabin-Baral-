'use client';

import { useState, type FormEvent } from 'react';
import { useAuth, type AuthModalTab } from './auth-provider';

export function AuthFormCard({
  initialTab = 'login',
  onSuccess,
}: {
  initialTab?: AuthModalTab;
  onSuccess?: () => void;
}) {
  const { busy, error, clearError, login, register } = useAuth();
  const [tab, setTab] = useState<AuthModalTab>(initialTab);

  function switchTab(next: AuthModalTab) {
    clearError();
    setTab(next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const phone = String(formData.get('phone') ?? '');
    const pin = String(formData.get('pin') ?? '');

    if (tab === 'login') {
      const ok = await login({ phone, pin });
      if (ok) onSuccess?.();
      return;
    }

    const fullName = String(formData.get('fullName') ?? '');
    const website = String(formData.get('website') ?? '');
    const ok = await register({ fullName, phone, pin, website });
    if (ok) onSuccess?.();
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-md border border-champagne-gold/40 bg-ivory p-1">
        <button
          type="button"
          onClick={() => switchTab('login')}
          className={`rounded px-3 py-2 text-sm font-medium transition ${
            tab === 'login'
              ? 'bg-deep-navy text-warm-white'
              : 'text-deep-navy hover:bg-warm-white/80'
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => switchTab('register')}
          className={`rounded px-3 py-2 text-sm font-medium transition ${
            tab === 'register'
              ? 'bg-deep-navy text-warm-white'
              : 'text-deep-navy hover:bg-warm-white/80'
          }`}
        >
          Create account
        </button>
      </div>

      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        {tab === 'register' && (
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
          <label className="mb-1 block text-sm font-medium text-deep-navy" htmlFor="auth-pin">
            {tab === 'register' ? 'Create a 4–6 digit PIN' : 'Your 4–6 digit PIN'}
          </label>
          <input
            id="auth-pin"
            name="pin"
            type="password"
            inputMode="numeric"
            pattern="\d{4,6}"
            minLength={4}
            maxLength={6}
            autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
            required
            placeholder="••••"
            className="w-full rounded-md border border-charcoal/25 bg-white px-3 py-2.5 text-sm tracking-widest text-charcoal focus:border-deep-navy"
          />
          <p className="mt-1 text-xs text-charcoal/70">
            Protects your private application status and member access without SMS fees.
          </p>
        </div>

        {tab === 'register' && (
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
            ? tab === 'register'
              ? 'Creating account…'
              : 'Signing in…'
            : tab === 'register'
              ? 'Create account & continue'
              : 'Sign in with phone & PIN'}
        </button>
      </form>
    </div>
  );
}
