import 'server-only';
import { cookies } from 'next/headers';
import type { UserRole } from '@/lib/crm/constants';
import { isPermissionSubset, resolvePermissions, serializePermissions, type Permissions } from '@/lib/crm/permissions';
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

/* ---------------------------------------------------------------- Team & Users. Call requirePermission('settings') first. */

interface RawTeamMember {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  permissions: string | null;
  is_active: number;
  last_seen_at: Date | null;
  employee_id: number | null;
  employee_name: string | null;
}

export interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  permissions: Permissions;
  is_active: number;
  /** Null for someone who has never signed in. */
  last_seen_at: Date | null;
  employee_id: number | null;
  employee_name: string | null;
}

const mapMember = (row: RawTeamMember): TeamMember => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  permissions: resolvePermissions(row.role, row.permissions),
  is_active: row.is_active,
  last_seen_at: row.last_seen_at,
  employee_id: row.employee_id,
  employee_name: row.employee_name,
});

const MEMBER_SQL = `SELECT u.id, u.name, u.email, u.role, u.permissions, u.is_active,
  COALESCE(s.last_seen_at, u.last_login_at) AS last_seen_at,
  e.id AS employee_id, e.name AS employee_name
  FROM users u
  LEFT JOIN (SELECT user_id, MAX(last_seen_at) AS last_seen_at FROM sessions GROUP BY user_id) s ON s.user_id = u.id
  LEFT JOIN employees e ON e.user_id = u.id`;

export async function listTeam(): Promise<TeamMember[]> {
  const rows = await db.rows<RawTeamMember>(
    `${MEMBER_SQL} ORDER BY u.is_active DESC, (u.role = 'owner') DESC, u.role, u.name, u.id`
  );
  return rows.map(mapMember);
}

export async function getMember(id: number): Promise<TeamMember | null> {
  const row = await db.row<RawTeamMember>(`${MEMBER_SQL} WHERE u.id = ?`, [id]);
  return row ? mapMember(row) : null;
}

export async function insertMember(
  member: { name: string; email: string; role: UserRole; permissions: Permissions; passwordHash: string },
  on: Db = db
): Promise<number> {
  const now = new Date();
  const { insertId } = await on.run(
    'INSERT INTO users (name, email, password_hash, role, permissions, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [member.name, member.email, member.passwordHash, member.role, serializePermissions(member.role, member.permissions), now, now]
  );
  return insertId;
}

export type MemberChange =
  | 'saved'
  | 'missing'
  /** It would have left the CRM without an admin. */
  | 'last-owner'
  /** The person making the change isn't allowed to touch this account or grant admin. */
  | 'denied';

/**
 * Runs a change with active admins locked so two admins demoting or deactivating each other at the
 * same moment can't leave the CRM with no admin. Non-admins with `settings` permission may manage
 * non-admin accounts, but can never modify an admin or grant the admin role.
 */
const changeMember = (
  change: { id: number; actorId: number; keepsOwner: boolean; nextRole?: UserRole; nextPermissions?: Permissions },
  apply: (tx: Db) => Promise<unknown>
): Promise<MemberChange> =>
  transaction(async (tx) => {
    const owners = await tx.rows<{ id: number }>(
      "SELECT u.id FROM users u WHERE u.role = 'owner' AND u.is_active = 1 ORDER BY u.id FOR UPDATE"
    );
    const actor = await tx.row<{ id: number; role: UserRole; permissions: string | null; is_active: number }>(
      'SELECT id, role, permissions, is_active FROM users WHERE id = ? FOR UPDATE',
      [change.actorId]
    );
    if (!actor || actor.is_active !== 1) return 'denied';
    const actorIsAdmin = actor.role === 'owner';
    const actorPerms = resolvePermissions(actor.role, actor.permissions);
    if (!actorIsAdmin && !actorPerms.settings) return 'denied';

    const target = await tx.row<{ id: number; role: UserRole; permissions: string | null }>(
      'SELECT id, role, permissions FROM users WHERE id = ? FOR UPDATE',
      [change.id]
    );
    if (!target) return 'missing';

    // Only an Admin can touch an Admin, grant Admin, touch a user with permissions they lack, or grant permissions they lack.
    if (!actorIsAdmin) {
      if (target.role === 'owner' || change.nextRole === 'owner') return 'denied';
      const targetPerms = resolvePermissions(target.role, target.permissions);
      const actorView = { role: actor.role, permissions: actorPerms };
      if (!isPermissionSubset(actorView, targetPerms)) return 'denied';
      if (change.nextPermissions && !isPermissionSubset(actorView, change.nextPermissions)) return 'denied';
    }
    if (!change.keepsOwner && target.role === 'owner' && owners.every((o) => o.id === change.id)) return 'last-owner';

    await apply(tx);
    return 'saved';
  });

/** Throws a duplicate key error when someone else has the email address. */
export const updateMember = (
  id: number,
  values: { name: string; email: string; role: UserRole; permissions: Permissions },
  actorId: number
) =>
  changeMember(
    { id, actorId, keepsOwner: values.role === 'owner', nextRole: values.role, nextPermissions: values.permissions },
    (tx) =>
      tx.run('UPDATE users SET name = ?, email = ?, role = ?, permissions = ? WHERE id = ?', [
        values.name,
        values.email,
        values.role,
        serializePermissions(values.role, values.permissions),
        id,
      ])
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
