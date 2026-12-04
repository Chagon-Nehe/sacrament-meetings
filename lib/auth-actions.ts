'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSession, SESSION_COOKIE } from './session';
import { verifySession } from './session';
import {
  findUserForLogin,
  registerUser,
  verifyUserPassword,
} from './users-db';

function safeCallbackUrl(value: FormDataEntryValue | null) {
  const url = typeof value === 'string' ? value : '/meetings';
  return url.startsWith('/') && !url.startsWith('//') ? url : '/meetings';
}

export async function login(
  _prevState: { error?: string } | undefined,
  formData: FormData,
) {
  const username = String(formData.get('username') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  let authenticated = false;

  try {
    const user = await findUserForLogin(username);
    if (user) {
      authenticated = await verifyUserPassword(user.password_hash, password);
    }
  } catch (error) {
    console.error('Failed to authenticate account:', error);
    return { error: 'Account login is unavailable. Please try again.' };
  }

  if (!authenticated) {
    return { error: 'The username or password is incorrect.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, createSession(username), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8,
  });

  redirect(safeCallbackUrl(formData.get('callbackUrl')));
}

export async function register(
  _prevState: { error?: string; success?: string } | undefined,
  formData: FormData,
) {
  const username = String(formData.get('username') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');

  if (!/^[a-zA-Z0-9_-]{3,30}$/.test(username)) {
    return {
      error: 'Username must be 3-30 characters and use only letters, numbers, hyphens or underscores.',
    };
  }
  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters.' };
  }
  if (password !== confirmPassword) {
    return { error: 'Passwords do not match.' };
  }

  try {
    await registerUser(username, password);
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (/users_username_key|duplicate key/i.test(message)) {
      return { error: 'That username is already registered.' };
    }
    console.error('Failed to register account:', error);
    return { error: 'Account registration is unavailable. Please try again.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, createSession(username.toLowerCase()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8,
  });

  redirect(safeCallbackUrl(formData.get('callbackUrl')));
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect('/login');
}

export async function requireAuthentication(callbackUrl = '/meetings') {
  const cookieStore = await cookies();
  if (!verifySession(cookieStore.get(SESSION_COOKIE)?.value)) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
}
