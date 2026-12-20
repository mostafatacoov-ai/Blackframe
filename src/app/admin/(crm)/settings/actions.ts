'use server';

import { revalidatePath } from 'next/cache';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { runAction } from '@/server/action';
import { hashPassword, verifyPassword } from '@/server/auth/password';
import { clearHits, hit } from '@/server/auth/rate-limit';
import { createSession, destroyUserSessions, requireUser } from '@/server/auth/session';
import { db, isDuplicateKey } from '@/server/db';
import { readForm } from '@/server/form';
import { endDevice, readNewPassword } from '@/server/users';

// Each person's own account. None of these take a user id: they only ever change the person signed in.

const refresh = () => revalidatePath('/admin', 'layout');

export async function updateProfile(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const name = f.text('name', 'Name', { required: true, max: 120 });
    const email = f.email('email', 'Email', { required: true });
    if (f.invalid || !email) return f.error();

    try {
      await db.run('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, user.id]);
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      f.fail('email', 'Someone else signs in with this email address.');
      return f.error();
    }
    refresh();
    return success(email === user.email ? 'Saved.' : `Saved. Sign in with ${email} from now on.`);
  });
}

export async function changePassword(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const current = formData.get('current');
    if (typeof current !== 'string' || !current) f.fail('current', 'Enter your current password.');
    const password = readNewPassword(f, formData);
    if (password !== formData.get('confirm')) f.fail('confirm', "The passwords don't match.");
    if (f.invalid || typeof current !== 'string') return f.error();

    if (!(await hit('password', String(user.id), 6, 15 * 60))) {
      return failure('Too many attempts. Wait 15 minutes and try again.');
    }
    const stored = await db.row<{ password_hash: string }>('SELECT u.password_hash FROM users u WHERE u.id = ?', [user.id]);
    if (!(await verifyPassword(current, stored?.password_hash ?? null))) {
      f.fail('current', 'This is not your current password.');
      return f.error();
    }
    if (password === current) {
      f.fail('password', 'Choose a password you are not using now.');
      return f.error();
    }

    await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [await hashPassword(password), user.id]);
    await destroyUserSessions(user.id);
    await createSession(user.id);
    await clearHits('password', String(user.id));
    refresh();
    return success('Password changed. Your other devices were signed out.');
  });
}

export async function signOutDevice(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const id = readForm(formData).raw('device');
    if (!/^[0-9a-f]{64}$/.test(id)) return failure('This device is already signed out.');
    await endDevice(user.id, id);
    refresh();
    return success('Device signed out.');
  });
}

export async function signOutOtherDevices(_state: ActionState | null, _form: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    await destroyUserSessions(user.id, { keepCurrent: true });
    refresh();
    return success('Signed out everywhere else.');
  });
}
