'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { USER_ROLES } from '@/lib/crm/constants';
import { ALL_PERMISSIONS, isPermissionSubset, PERMISSION_KEYS, type Permissions } from '@/lib/crm/permissions';
import { runAction } from '@/server/action';
import { hashPassword } from '@/server/auth/password';
import { requirePermission } from '@/server/auth/session';
import { isDuplicateKey, transaction } from '@/server/db';
import { readForm } from '@/server/form';
import * as users from '@/server/users';

const TEAM = '/admin/settings/team';
const GONE = 'This account no longer exists.';
const EMAIL_TAKEN = 'Someone already signs in with this email address.';

const refresh = () => revalidatePath('/admin', 'layout');

function readPermissions(f: ReturnType<typeof readForm>, role: string): Permissions {
  if (role === 'owner') return { ...ALL_PERMISSIONS };
  const perms = {} as Permissions;
  for (const key of PERMISSION_KEYS) {
    perms[key] = f.checkbox(`perm_${key}`);
  }
  return perms;
}

const readMember = (f: ReturnType<typeof readForm>) => {
  const role = f.option('role', 'Role', USER_ROLES);
  return {
    name: f.text('name', 'Name', { required: true, max: 120 }),
    email: f.email('email', 'Email', { required: true }) ?? '',
    role,
    permissions: readPermissions(f, role),
  };
};

/** Null when the change went through. */
function refusal(change: users.MemberChange): ActionState | null {
  switch (change) {
    case 'saved':
      return null;
    case 'missing':
      return failure(GONE);
    case 'last-owner':
      return failure('This is the only active admin. Make someone else an admin first.');
    case 'denied':
      return failure('Only an admin can make this change.');
  }
}

export async function addMember(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('settings');
    const f = readForm(formData);
    const member = readMember(f);
    const employeeId = f.id('employee_id', 'Employee');
    const password = users.readNewPassword(f, formData);
    if (member.role === 'owner' && actor.role !== 'owner') {
      f.fail('role', 'Only an admin can create another admin account.');
    } else if (!isPermissionSubset(actor, member.permissions)) {
      return failure('You can only grant permissions that your own account already holds.');
    }
    if (f.invalid) return f.error();

    const passwordHash = await hashPassword(password);
    try {
      await transaction(async (tx) => {
        const userId = await users.insertMember({ ...member, passwordHash }, tx);
        if (employeeId) {
          await tx.run('UPDATE employees SET user_id = ? WHERE id = ? AND user_id IS NULL', [userId, employeeId]);
        }
      });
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
    const actor = await requirePermission('settings');
    const f = readForm(formData);
    const id = f.id('id', 'Account', { required: true });
    const values = readMember(f);
    if (!id) return failure(GONE);
    if (values.role === 'owner' && actor.role !== 'owner') {
      f.fail('role', 'Only an admin can assign the admin role.');
    } else if (!isPermissionSubset(actor, values.permissions)) {
      return failure('You can only grant permissions that your own account already holds.');
    }
    if (f.invalid) return f.error();

    let change: users.MemberChange;
    try {
      change = await users.updateMember(id, values, actor.id);
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      f.fail('email', EMAIL_TAKEN);
      return f.error();
    }
    const refused = refusal(change);
    if (refused) return refused;

    refresh();
    const stillHasSettings = values.role === 'owner' || values.permissions.settings;
    redirect(`${id === actor.id && !stillHasSettings ? '/admin/settings' : TEAM}?flash=saved`);
  });
}

export async function resetPassword(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('settings');
    const f = readForm(formData);
    const id = f.id('id', 'Account', { required: true });
    if (!id) return failure(GONE);
    if (id === actor.id) return failure('Change your own password under My account.');
    const password = users.readNewPassword(f, formData);
    if (f.invalid) return f.error();

    const refused = refusal(await users.resetMemberPassword(id, await hashPassword(password), actor.id));
    if (refused) return refused;
    refresh();
    return success('Password changed. They were signed out everywhere.');
  });
}

export async function setActive(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('settings');
    const f = readForm(formData);
    const id = f.id('id', 'Account', { required: true });
    const active = f.raw('active');
    if (!id || (active !== '0' && active !== '1')) return failure(GONE);
    if (id === actor.id) return failure("You can't deactivate your own account.");

    const refused = refusal(await users.setMemberActive(id, active === '1', actor.id));
    if (refused) return refused;
    refresh();
    redirect(`${TEAM}?flash=saved`);
  });
}
