import 'server-only';
import { cookies } from 'next/headers';
import type { UserRole } from '@/lib/crm/constants';
import { SESSION_COOKIE } from '@/lib/crm/session-cookie';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from './auth/password';
import { hashToken, IDLE_DAYS } from './auth/session';
import { db, transaction, type Db } from './db';
import type { readForm } from './form';

/**
 * Reads a new password exactly as typed: unlike other fields it isn't trimmed. The sign-in form
 * doesn't trim either.
 */
export function readNewPassword(f: ReturnType<typeof readForm>, form: FormData, name = 'password'): string {
  const value = form.get(name);
  const password = typeof value === 'string' ? value : '';
  if (password.length < MIN_PASSWORD_LENGTH) f.fail(name, `Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  if (password.length > MAX_PASSWORD_LENGTH) f.fail(name, 'This password is too long.');
  return password;
}

/* ---------------------------------------------------------------- Signed-in devices */

export interface Device {
  id: string;
  user_agent: string | null;
  created_at: Date;
  last_seen_at: Date;
  current: boolean;
}

/** The browsers a person is signed in with, the latest first. */
export async function listDevices(userId: number): Promise<Device[]> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? '';
  const currentId = hashToken(token);
  const now = Date.now();
  const rows = await db.rows<Omit<Device, 'current'>>(
    `SELECT s.id, s.user_agent, s.created_at, s.last_seen_at FROM sessions s
     WHERE s.user_id = ? AND s.expires_at > ? AND s.last_seen_at > ? ORDER BY s.last_seen_at DESC, s.id`,
    [userId, new Date(now), new Date(now - IDLE_DAYS * 86_400_000)]
  );
  return rows
    .map((row) => ({ ...row, current: row.id === currentId }))
    .sort((a, b) => Number(b.current) - Number(a.current));
}

/** Only ends a session that belongs to `userId`. */
export const endDevice = (userId: number, sessionId: string) =>
  db.run('DELETE FROM sessions WHERE id = ? AND user_id = ?', [sessionId, userId]);

/* ---------------------------------------------------------------- Team. Owners only: call requireOwner() first. */

export interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: number;
  /** Null for someone who has never signed in. */
  last_seen_at: Date | null;
}

const MEMBER_SQL = `SELECT u.id, u.name, u.email, u.role, u.is_active, COALESCE(s.last_seen_at, u.last_login_at) AS last_seen_at
  FROM users u
  LEFT JOIN (SELECT user_id, MAX(last_seen_at) AS last_seen_at FROM sessions GROUP BY user_id) s ON s.user_id = u.id`;

export const listTeam = () => db.rows<TeamMember>(`${MEMBER_SQL} ORDER BY u.is_active DESC, u.role, u.name, u.id`);

export const getMember = (id: number) => db.row<TeamMember>(`${MEMBER_SQL} WHERE u.id = ?`, [id]);

export async function insertMember(member: { name: string; email: string; role: UserRole; passwordHash: string }): Promise<number> {
  const now = new Date();
  const { insertId } = await db.run(
    'INSERT INTO users (name, email, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [member.name, member.email, member.passwordHash, member.role, now, now]
  );
  return insertId;
}

export type MemberChange =
  | 'saved'
  | 'missing'
  /** It would have left the CRM without an owner. */
  | 'last-owner'
  /** The person making the change stopped being an owner in the meantime. */
  | 'denied';

/**
 * Runs a change with the rows of all active owners locked, so that two owners who demote or
 * deactivate each other at the same moment can't both succeed. `keepsOwner` says whether the
 * member is still an active owner afterwards, if they were one before.
 */
const changeMember = (
  change: { id: number; actorId: number; keepsOwner: boolean },
  apply: (tx: Db) => Promise<unknown>
): Promise<MemberChange> =>
  transaction(async (tx) => {
    const owners = await tx.rows<{ id: number }>(
      "SELECT u.id FROM users u WHERE u.role = 'owner' AND u.is_active = 1 ORDER BY u.id FOR UPDATE"
    );
    if (!owners.some((o) => o.id === change.actorId)) return 'denied';
    if (!(await tx.row('SELECT u.id FROM users u WHERE u.id = ? FOR UPDATE', [change.id]))) return 'missing';
    if (!change.keepsOwner && owners.every((o) => o.id === change.id)) return 'last-owner';
    await apply(tx);
    return 'saved';
  });

/** Throws a duplicate key error when someone else has the email address. */
export const updateMember = (id: number, values: { name: string; email: string; role: UserRole }, actorId: number) =>
  changeMember({ id, actorId, keepsOwner: values.role === 'owner' }, (tx) =>
    tx.run('UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?', [values.name, values.email, values.role, id])
  );

/** Deactivating also signs the person out everywhere. */
export const setMemberActive = (id: number, active: boolean, actorId: number) =>
  changeMember({ id, actorId, keepsOwner: active }, async (tx) => {
    await tx.run('UPDATE users SET is_active = ? WHERE id = ?', [active, id]);
    if (!active) await tx.run('DELETE FROM sessions WHERE user_id = ?', [id]);
  });

/** Sets a new password and signs the person out everywhere. */
export const resetMemberPassword = (id: number, passwordHash: string, actorId: number) =>
  changeMember({ id, actorId, keepsOwner: true }, async (tx) => {
    await tx.run('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
    await tx.run('DELETE FROM sessions WHERE user_id = ?', [id]);
  });
