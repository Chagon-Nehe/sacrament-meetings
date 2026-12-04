'use client';

import { useActionState } from 'react';
import { register } from '@/lib/auth-actions';

export default function RegistrationForm({
  callbackUrl,
}: {
  callbackUrl?: string;
}) {
  const [state, formAction] = useActionState(register, undefined);

  return (
    <form action={formAction} className="space-y-5 rounded-lg border border-line bg-surface p-6">
      <h1 className="text-2xl font-semibold">Create an account</h1>
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? '/meetings'} />
      <label className="block space-y-1 text-sm font-medium">
        Username
        <input
          name="username"
          type="text"
          autoComplete="username"
          pattern="[a-zA-Z0-9_-]{3,30}"
          required
          className="block w-full rounded border border-line px-3 py-2 font-normal"
        />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className="block w-full rounded border border-line px-3 py-2 font-normal"
        />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        Confirm password
        <input
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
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
        Create account
      </button>
    </form>
  );
}
