'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { USER_ROLES } from '@/lib/crm/constants';
import { runAction } from '@/server/action';
import { hashPassword } from '@/server/auth/password';
import { requireOwner } from '@/server/auth/session';
import { isDuplicateKey } from '@/server/db';
import { readForm } from '@/server/form';
import * as users from '@/server/users';

const TEAM = '/admin/settings/team';
const GONE = 'This account no longer exists.';
const EMAIL_TAKEN = 'Someone already signs in with this email address.';

const refresh = () => revalidatePath('/admin', 'layout');

const readMember = (f: ReturnType<typeof readForm>) => ({
  name: f.text('name', 'Name', { required: true, max: 120 }),
  email: f.email('email', 'Email', { required: true }) ?? '',
  role: f.option('role', 'Role', USER_ROLES),
});

/** Null when the change went through. */
function refusal(change: users.MemberChange): ActionState | null {
  switch (change) {
    case 'saved':
      return null;
    case 'missing':
      return failure(GONE);
    case 'last-owner':
      return failure('This is the only active owner. Make someone else an owner first.');
    case 'denied':
      return failure('Only an owner can do this.');
  }
}

export async function addMember(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requireOwner();
    const f = readForm(formData);
    const member = readMember(f);
    const password = users.readNewPassword(f, formData);
    if (f.invalid) return f.error();

    try {
      await users.insertMember({ ...member, passwordHash: await hashPassword(password) });
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      f.fail('email', EMAIL_TAKEN);
      return f.error();
    }
    refresh();
    return success('Account created.');
  });
}

export async function updateMember(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const owner = await requireOwner();
    const f = readForm(formData);
    const id = f.id('id', 'Account', { required: true });
    const values = readMember(f);
    if (!id) return failure(GONE);
    if (f.invalid) return f.error();

    let change: users.MemberChange;
    try {
      change = await users.updateMember(id, values, owner.id);
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      f.fail('email', EMAIL_TAKEN);
      return f.error();
    }
    const refused = refusal(change);
    if (refused) return refused;

    refresh();
    // Someone who gave up their own owner role can't open the team page any more.
    redirect(`${id === owner.id && values.role !== 'owner' ? '/admin/settings' : TEAM}?flash=saved`);
  });
}

export async function resetPassword(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const owner = await requireOwner();
    const f = readForm(formData);
    const id = f.id('id', 'Account', { required: true });
    if (!id) return failure(GONE);
    // That page asks for the current password.
    if (id === owner.id) return failure('Change your own password under My account.');
    const password = users.readNewPassword(f, formData);
    if (f.invalid) return f.error();

    const refused = refusal(await users.resetMemberPassword(id, await hashPassword(password), owner.id));
    if (refused) return refused;
    refresh();
    return success('Password changed. They were signed out everywhere.');
  });
}

export async function setActive(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const owner = await requireOwner();
    const f = readForm(formData);
    const id = f.id('id', 'Account', { required: true });
    const active = f.raw('active');
    if (!id || (active !== '0' && active !== '1')) return failure(GONE);
    if (id === owner.id) return failure("You can't deactivate your own account.");

    const refused = refusal(await users.setMemberActive(id, active === '1', owner.id));
    if (refused) return refused;
    refresh();
    redirect(`${TEAM}?flash=saved`);
  });
}
