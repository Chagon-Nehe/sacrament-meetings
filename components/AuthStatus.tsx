import Link from 'next/link';
import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { logout } from '@/lib/auth-actions';
import { SESSION_COOKIE, verifySession } from '@/lib/session';

export default async function AuthStatus() {
  await connection();
  const cookieStore = await cookies();
  const isAuthenticated = verifySession(cookieStore.get(SESSION_COOKIE)?.value);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded border border-white/70 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/10"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded border border-white/70 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/10"
        >
          Register
        </Link>
      </div>
    );
  }

  return (
    <form action={logout}>
      <button
        type="submit"
        className="rounded border border-white/70 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/10"
      >
        Sign out
      </button>
    </form>
  );
}
