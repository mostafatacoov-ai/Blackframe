'use client';

import { useState } from 'react';
import { USER_ROLES, type UserRole } from '@/lib/crm/constants';
import { ALL_PERMISSIONS, PERMISSION_LIST, ROLE_PRESETS, type PermissionKey, type Permissions } from '@/lib/crm/permissions';
import type { TeamMember } from '@/server/users';
import { Checkbox, Field, Input, Select } from '../form';

export function MemberFields({
  member,
  canAssignAdmin = true,
  defaultName,
  defaultEmail,
}: {
  member?: Pick<TeamMember, 'name' | 'email' | 'role' | 'permissions'>;
  canAssignAdmin?: boolean;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const initialRole: UserRole = member?.role ?? 'staff';
  const [role, setRole] = useState<UserRole>(initialRole);
  const [perms, setPerms] = useState<Permissions>(member?.permissions ?? ROLE_PRESETS[initialRole]);
  const isOwnerRole = role === 'owner';

  const roleOptions = canAssignAdmin ? USER_ROLES : USER_ROLES.filter((r) => r.value !== 'owner');

  const onRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    setPerms({ ...ROLE_PRESETS[nextRole] });
  };

  const togglePerm = (key: PermissionKey, checked: boolean) => {
    setPerms((prev) => ({ ...prev, [key]: checked }));
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label="Name" required>
          <Input name="name" defaultValue={member?.name ?? defaultName} maxLength={120} />
        </Field>
        <Field name="email" label="Email" required hint="They sign in with this address.">
          <Input name="email" type="email" dir="ltr" defaultValue={member?.email ?? defaultEmail} maxLength={190} />
        </Field>
        <Field
          name="role"
          label="Role"
          required
          className="sm:col-span-2"
          hint={
            isOwnerRole
              ? 'Admins have full access to every section, finance, HR, settings, and creating/editing all users (including other admins).'
              : 'Pick a role preset, then fine-tune the exact CRM access rules below.'
          }
        >
          <Select
            name="role"
            options={roleOptions}
            value={role}
            onChange={(e) => onRoleChange(e.target.value as UserRole)}
            className="sm:w-1/2"
          />
        </Field>
      </div>

      <fieldset className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">Access rules</legend>
        {isOwnerRole ? (
          <p className="mb-3 text-[13px] text-amber-200/90">
            Admin rule grants full access to every module and cannot be restricted.
          </p>
        ) : (
          <p className="mb-3 text-[13px] text-zinc-400">
            Choose which CRM sections this employee can view and manage.
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {PERMISSION_LIST.map((perm) => {
            const checked = isOwnerRole ? ALL_PERMISSIONS[perm.key] : perms[perm.key];
            return (
              <Checkbox
                key={perm.key}
                name={`perm_${perm.key}`}
                value="1"
                checked={checked}
                disabled={isOwnerRole}
                onChange={(e) => togglePerm(perm.key, e.target.checked)}
                label={perm.label}
                hint={perm.description}
                className={isOwnerRole ? 'opacity-75' : undefined}
              />
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
