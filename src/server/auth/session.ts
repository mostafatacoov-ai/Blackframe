import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { UserRole } from '@/lib/crm/constants';
import { hasPermission, resolvePermissions, type PermissionKey, type Permissions } from '@/lib/crm/permissions';
import { KNOWN_COOKIE, PATH_HEADER, SESSION_COOKIE } from '@/lib/crm/session-cookie';
import { seal, unseal } from '../crypto';
import { db } from '../db';
import { clientIp } from './rate-limit';

const SESSION_DAYS = 14;
/** A session that was idle for longer no longer works. */
export const IDLE_DAYS = 4;
const DAY = 86_400_000;

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
} as const;

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  permissions: Permissions;
}

/** Sessions are stored under this hash, which can't be turned back into the cookie. */
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

/** Signs a user in. Call from a server action or route handler only (it sets a cookie). */
export async function createSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  const now = Date.now();
  const expires = new Date(now + SESSION_DAYS * DAY);
  const userAgent = (await headers()).get('user-agent')?.slice(0, 255) ?? null;

  await db.run('DELETE FROM sessions WHERE expires_at < ? OR last_seen_at < ?', [
    new Date(now),
    new Date(now - IDLE_DAYS * DAY),
  ]);
  await db.run('INSERT INTO sessions (id, user_id, ip, user_agent, expires_at) VALUES (?, ?, ?, ?, ?)', [
    hashToken(token),
    userId,
    await clientIp(),
    userAgent,
    expires,
  ]);

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, { ...COOKIE_OPTIONS, expires });
  try {
    jar.set(KNOWN_COOKIE, seal(`known:${userId}`), { ...COOKIE_OPTIONS, maxAge: 365 * 86_400 });
  } catch {
    // No secret to seal it with, as on a developer's computer. Signing in works without it.
  }
}

/**
 * Whether this person signed in from this browser before. Such browsers have their own limit on
 * attempts, so that nobody can lock the owner out by entering wrong passwords for their address.
 */
export async function isKnownBrowser(userId: number): Promise<boolean> {
  const value = (await cookies()).get(KNOWN_COOKIE)?.value;
  return !!value && value.length < 200 && unseal(value) === `known:${userId}`;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.run('DELETE FROM sessions WHERE id = ?', [hashToken(token)]);
  // Not jar.delete(): browsers ignore changes to a __Host- cookie that lack the Secure attribute.
  jar.set(SESSION_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 });
}

/** Ends a user's sessions, for example after a password change. `keepCurrent` leaves this browser signed in. */
export async function destroyUserSessions(userId: number, options: { keepCurrent?: boolean } = {}): Promise<void> {
  const token = options.keepCurrent ? (await cookies()).get(SESSION_COOKIE)?.value : undefined;
  await db.run('DELETE FROM sessions WHERE user_id = ? AND id <> ?', [userId, token ? hashToken(token) : '']);
}

/** The signed-in user, or null. Looked up once per request. */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;

  const id = hashToken(token);
  const now = new Date();
  const row = await db.row<Omit<SessionUser, 'permissions'> & { permissions: string | null; last_seen_at: Date }>(
    `SELECT u.id, u.name, u.email, u.role, u.permissions, s.last_seen_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > ? AND s.last_seen_at > ? AND u.is_active = 1`,
    [id, now, new Date(now.getTime() - IDLE_DAYS * DAY)]
  );
  if (!row) return null;

  if (now.getTime() - row.last_seen_at.getTime() > 10 * 60_000) {
    await db.run('UPDATE sessions SET last_seen_at = ? WHERE id = ?', [now, id]);
  }
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    permissions: resolvePermissions(row.role, row.permissions),
  };
});

/** Validates a forwarded CRM return path so spoofed headers can never inject parameters or external redirects. */
function safeReturnPath(raw: string | null): string | null {
  if (!raw || raw.length > 500) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  if (!decoded.startsWith('/admin') || decoded.startsWith('//') || decoded.includes('\\')) return null;
  try {
    const url = new URL(decoded, 'https://crm.invalid');
    if (url.origin !== 'https://crm.invalid') return null;
    if (url.pathname !== '/admin' && !url.pathname.startsWith('/admin/')) return null;
    return `${url.pathname}${url.search}`;
  } catch {
    return null;
  }
}

/**
 * Every CRM page, server action and route handler starts with one of these guards.
 * The proxy's redirect is only a convenience and must not be relied on.
 */
export async function requireUser(): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) {
    const next = safeReturnPath((await headers()).get(PATH_HEADER));
    redirect(next ? `/admin/login?next=${encodeURIComponent(next)}` : '/admin/login');
  }
  return user;
}

/** Admins (role = 'owner') only: full control over all accounts, roles, and deletions. */
export async function requireOwner(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== 'owner') redirect('/admin?denied=1');
  return user;
}

/** Requires a specific module permission. Admins (role = 'owner') always pass. */
export async function requirePermission(permission: PermissionKey): Promise<SessionUser> {
  const user = await requireUser();
  if (!hasPermission(user, permission)) redirect('/admin?denied=1');
  return user;
}
