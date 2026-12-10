'use server';

import { redirect } from 'next/navigation';
import { failure, type ActionState } from '@/lib/crm/action-state';
import { runAction } from '@/server/action';
import {
  hashPassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  passwordChecksBusy,
  verifyPassword,
} from '@/server/auth/password';
import { clearHits, clientKey, hit } from '@/server/auth/rate-limit';
import { createSession, destroySession, isKnownBrowser } from '@/server/auth/session';
import { secretsMatch } from '@/server/crypto';
import { db, transaction } from '@/server/db';
import { setupKey } from '@/server/env';
import { readForm } from '@/server/form';

/** Only paths inside the CRM, so a crafted login link can't send people to another site. */
function safeNext(value: string): string {
  try {
    // Checked after parsing, as the browser will: "/admin/../" and stray tabs can hide another address.
    const url = new URL(value, 'https://crm.invalid');
    if (url.origin === 'https://crm.invalid' && /^\/admin(?:\/|$)/.test(url.pathname) && !url.pathname.includes('//')) {
      return url.pathname + url.search;
    }
  } catch {
    // Not an address at all.
  }
  return '/admin';
}

const TOO_MANY = 'Too many attempts. Wait 15 minutes and try again.';

export async function login(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const f = readForm(formData);
    const email = f.email('email', 'Email', { required: true });
    const password = formData.get('password');
    if (typeof password !== 'string' || !password) f.fail('password', 'Password is required.');
    if (f.invalid || !email || typeof password !== 'string') return f.error();

    const ip = await clientKey();
    if (!(await hit('login-ip', ip, 40, 15 * 60))) return failure(TOO_MANY);

    const found = await db.row<{ id: number; email: string; password_hash: string; is_active: number }>(
      'SELECT id, email, password_hash, is_active FROM users WHERE email = ?',
      [email]
    );
    // The database ignores accents and invisible characters. Accepting such spellings would give every one of them its own limit.
    const user = found?.email === email ? found : null;

    if (user && (await isKnownBrowser(user.id))) {
      if (!(await hit('login-known', `${ip}|${user.id}`, 10, 15 * 60))) return failure(TOO_MANY);
    } else {
      if (!(await hit('login', `${ip}|${email}`, 8, 15 * 60))) return failure(TOO_MANY);
      if (!(await hit('login-email', email, 60, 60 * 60))) {
        return failure('Too many attempts for this account. Wait up to an hour, or use a browser you signed in with before.');
      }
    }
    if (passwordChecksBusy()) return failure('The server is busy. Wait a few seconds and try again.');

    const valid = await verifyPassword(password, user?.password_hash ?? null);
    if (!user || !valid || user.is_active !== 1) return failure('The email or password is wrong.');

    await clearHits('login', `${ip}|${email}`);
    await clearHits('login-known', `${ip}|${user.id}`);
    await db.run('UPDATE users SET last_login_at = ? WHERE id = ?', [new Date(), user.id]);
    await createSession(user.id);
    redirect(safeNext(f.raw('next')));
  });
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect('/admin/login');
}

/** Creates the first owner. Works only while there are no users, and only with the key from the server's environment. */
export async function createFirstOwner(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const key = setupKey();
    if (!key) return failure('CRM_SETUP_KEY is not set on the server.');
    if (!(await hit('setup', await clientKey(), 10, 15 * 60)) || !(await hit('setup-all', '', 60, 60 * 60))) {
      return failure(TOO_MANY);
    }

    const f = readForm(formData);
    const given = f.raw('key');
    const name = f.text('name', 'Name', { required: true, max: 120 });
    const email = f.email('email', 'Email', { required: true });
    const password = String(formData.get('password') ?? '');
    if (password.length < MIN_PASSWORD_LENGTH) f.fail('password', `Use at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (password.length > MAX_PASSWORD_LENGTH) f.fail('password', 'This password is too long.');
    if (password !== String(formData.get('confirm') ?? '')) f.fail('confirm', "The passwords don't match.");
    if (!given || !secretsMatch(given, key)) f.fail('key', 'This is not the right setup key.');
    if (f.invalid || !email) return f.error();

    const hash = await hashPassword(password);
    const id = await transaction(async (tx) => {
      // The counter row serialises two people submitting at the same moment.
      await tx.run("INSERT INTO counters (name, value) VALUES ('setup', 1) ON DUPLICATE KEY UPDATE value = value + 1");
      if (await tx.row('SELECT id FROM users LIMIT 1 FOR UPDATE')) return null;
      const result = await tx.run("INSERT INTO users (name, email, password_hash, role, last_login_at) VALUES (?, ?, ?, 'owner', ?)", [
        name,
        email,
        hash,
        new Date(),
      ]);
      return result.insertId;
    });
    if (id === null) return failure('The CRM already has an owner. Sign in instead.');

    await createSession(id);
    redirect('/admin?flash=welcome');
  });
}
