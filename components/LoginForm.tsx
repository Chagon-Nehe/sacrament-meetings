'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { login } from '@/lib/auth-actions';

export default function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, formAction] = useActionState(login, undefined);

  return (
    <form action={formAction} className="space-y-5 rounded-lg border border-line bg-surface p-6">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? '/meetings'} />
      <label className="block space-y-1 text-sm font-medium">
        Username
        <input
          name="username"
          type="text"
          autoComplete="username"
          required
          className="block w-full rounded border border-line px-3 py-2 font-normal"
        />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="block w-full rounded border border-line px-3 py-2 font-normal"
        />
      </label>
      {state?.error ? (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        className="rounded bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
      >
        Sign in
      </button>
      <p className="text-sm text-muted">
        Need an account?{' '}
        <Link href={`/register${callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ''}`} className="font-medium text-brand underline">
          Create one
        </Link>
      </p>
    </form>
  );
}
