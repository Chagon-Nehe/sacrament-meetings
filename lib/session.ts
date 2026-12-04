import { createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'sacrament_session';

const getSecret = () =>
  process.env.AUTH_SECRET ?? 'local-development-session-secret-change-me';

function sign(value: string) {
  return createHmac('sha256', getSecret()).update(value).digest('base64url');
}

export function createSession(username: string) {
  const encodedUsername = Buffer.from(username).toString('base64url');
  const value = `${encodedUsername}.${Date.now()}`;
  return `${value}.${sign(value)}`;
}

export function verifySession(cookieValue?: string) {
  if (!cookieValue) return false;

  const parts = cookieValue.split('.');
  if (parts.length !== 3) return false;

  const value = `${parts[0]}.${parts[1]}`;
  const expected = sign(value);
  const supplied = Buffer.from(parts[2]);
  const signature = Buffer.from(expected);

  if (
    supplied.length !== signature.length ||
    !timingSafeEqual(supplied, signature)
  ) {
    return false;
  }

  const issuedAt = Number(parts[1]);
  const maxAge = 8 * 60 * 60 * 1000;
  return Number.isFinite(issuedAt) && Date.now() - issuedAt < maxAge;
}
