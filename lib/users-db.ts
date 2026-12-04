import bcrypt from 'bcryptjs';
import { neon } from '@neondatabase/serverless';

export interface Account {
  id: number;
  username: string;
  password_hash: string;
  created_at: Date;
}

function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured');
  }
  return neon(process.env.DATABASE_URL);
}

async function ensureUsersTable() {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  return sql;
}

export async function registerUser(username: string, password: string) {
  const normalizedUsername = username.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  const sql = await ensureUsersTable();

  const rows = await sql`
    INSERT INTO users (username, password_hash)
    VALUES (${normalizedUsername}, ${passwordHash})
    RETURNING id, username, created_at
  `;

  return rows[0] as unknown as Omit<Account, 'password_hash'>;
}

export async function findUserForLogin(username: string) {
  const normalizedUsername = username.trim().toLowerCase();
  const sql = await ensureUsersTable();
  const rows = await sql`
    SELECT id, username, password_hash, created_at
    FROM users
    WHERE username = ${normalizedUsername}
    LIMIT 1
  `;

  return (rows[0] as unknown as Account) ?? null;
}

export async function verifyUserPassword(passwordHash: string, password: string) {
  return bcrypt.compare(password, passwordHash);
}
