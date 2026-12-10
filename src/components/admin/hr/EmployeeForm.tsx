'use client';

import { useState } from 'react';
import Link from '@/components/admin/Link';
import {
  DEPARTMENTS,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
  USER_ROLES,
  type Currency,
  type UserRole,
} from '@/lib/crm/constants';
import { ALL_PERMISSIONS, PERMISSION_LIST, ROLE_PRESETS, type PermissionKey, type Permissions } from '@/lib/crm/permissions';
import type { FormAction } from '@/lib/crm/action-state';
import type { Employee } from '@/server/hr';
import type { Choice } from '@/server/lookups';
import { ActionForm, Checkbox, Combobox, Field, Input, MoneyInput, Select, SubmitButton, Textarea } from '../form';
import { Panel } from '../ui';

const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
function generatePassword(): string {
  const chars: string[] = [];
  while (chars.length < 16) {
    for (const byte of crypto.getRandomValues(new Uint8Array(32))) {
      if (byte < 256 - (256 % ALPHABET.length) && chars.length < 16) chars.push(ALPHABET[byte % ALPHABET.length]);
    }
  }
  return chars.join('').replace(/(.{4})(?=.)/g, '$1-');
}

export function EmployeeForm({
  action,
  employee,
  defaultCurrency,
  userChoices,
  canCreateLogin,
  canAssignAdmin,
  minPasswordLength = 10,
  cancelHref,
  submitLabel,
}: {
  action: FormAction;
  employee?: Employee;
  defaultCurrency: Currency;
  userChoices: Choice[];
  canCreateLogin?: boolean;
  canAssignAdmin?: boolean;
  minPasswordLength?: number;
  cancelHref: string;
  submitLabel: string;
}) {
  const [createLogin, setCreateLogin] = useState(false);
  const [role, setRole] = useState<UserRole>('staff');
  const [perms, setPerms] = useState<Permissions>({ ...ROLE_PRESETS.staff });
  const [password, setPassword] = useState('');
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
    <ActionForm action={action} label={submitLabel} className="max-w-4xl space-y-5">
      {employee && <input type="hidden" name="id" value={employee.id} />}

      <Panel title="Employee profile">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="name" label="Full name" required>
            <Input name="name" defaultValue={employee?.name} maxLength={160} />
          </Field>
          <Field name="job_title" label="Job title" hint="For example: Full-Stack Developer, Sales Lead, 3D Print Technician.">
            <Input name="job_title" defaultValue={employee?.job_title ?? ''} maxLength={120} />
          </Field>
          <Field name="email" label="Email" required={createLogin}>
            <Input name="email" type="email" dir="ltr" defaultValue={employee?.email ?? ''} maxLength={190} />
          </Field>
          <Field name="phone" label="Phone / WhatsApp">
            <Input name="phone" type="tel" dir="ltr" defaultValue={employee?.phone ?? ''} maxLength={40} />
          </Field>
          <Field name="department" label="Department" required>
            <Select name="department" options={DEPARTMENTS} defaultValue={employee?.department ?? 'engineering'} />
          </Field>
          <Field name="employment_type" label="Employment type" required>
            <Select name="employment_type" options={EMPLOYMENT_TYPES} defaultValue={employee?.employment_type ?? 'full_time'} />
          </Field>
          <Field name="status" label="Status" required>
            <Select name="status" options={EMPLOYEE_STATUSES} defaultValue={employee?.status ?? 'active'} />
          </Field>
          <Field name="salary" label="Monthly salary" hint="Optional. Visible to HR and Finance.">
            <MoneyInput
              name="salary"
              defaultValue={employee?.salary}
              defaultCurrency={employee?.currency ?? defaultCurrency}
            />
          </Field>
          <Field name="hire_date" label="Hire date">
            <Input name="hire_date" type="date" dir="ltr" defaultValue={employee?.hire_date ?? ''} />
          </Field>
          <Field name="end_date" label="End date" hint="Only if resigned or terminated.">
            <Input name="end_date" type="date" dir="ltr" defaultValue={employee?.end_date ?? ''} />
          </Field>
        </div>
      </Panel>

      <Panel title="Personal & emergency details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="national_id" label="National ID / Passport">
            <Input name="national_id" dir="ltr" defaultValue={employee?.national_id ?? ''} maxLength={80} />
          </Field>
          <Field name="emergency_contact" label="Emergency contact" hint="Name and phone number.">
            <Input name="emergency_contact" defaultValue={employee?.emergency_contact ?? ''} maxLength={200} />
          </Field>
          <Field name="address" label="Address" className="sm:col-span-2">
            <Input name="address" defaultValue={employee?.address ?? ''} maxLength={500} />
          </Field>
          <Field name="notes" label="HR notes" className="sm:col-span-2">
            <Textarea name="notes" defaultValue={employee?.notes ?? ''} maxLength={10000} />
          </Field>
        </div>
      </Panel>

      <Panel
        title="CRM login access"
        description="Link this employee to an existing CRM account, or create a new login with role and rules."
      >
        <div className="space-y-4">
          {!createLogin && (
            <Field
              name="user_id"
              label="Linked CRM user account"
              hint="Optional. Connects this HR profile to a CRM login."
            >
              <Combobox
                name="user_id"
                options={userChoices}
                defaultValue={employee?.user_id ? String(employee.user_id) : ''}
                placeholder="Search unlinked CRM users…"
              />
            </Field>
          )}

          {!employee && canCreateLogin && (
            <Checkbox
              name="create_login"
              value="1"
              checked={createLogin}
              onChange={(e) => setCreateLogin(e.target.checked)}
              label="Also create a new CRM login for this employee"
              hint="Creates their sign-in account immediately using the email above and assigns their role and access rules."
            />
          )}

          {!employee && canCreateLogin && createLogin && (
            <div className="space-y-4 rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field name="login_role" label="CRM role" required>
                  <Select
                    name="login_role"
                    options={roleOptions}
                    value={role}
                    onChange={(e) => onRoleChange(e.target.value as UserRole)}
                  />
                </Field>
                <Field
                  name="login_password"
                  label="Temporary password"
                  required
                  hint={`At least ${minPasswordLength} characters. Copy it before saving to share with the employee.`}
                >
                  <div className="flex gap-2">
                    <Input
                      name="login_password"
                      dir="ltr"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoCapitalize="none"
                      spellCheck={false}
                      className="font-mono"
                    />
                    <button
                      type="button"
                      className="crm-btn-secondary h-10 shrink-0"
                      onClick={() => setPassword(generatePassword())}
                    >
                      Generate
                    </button>
                  </div>
                </Field>
              </div>

              <fieldset>
                <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Access rules
                </legend>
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
          )}
        </div>
      </Panel>

      <div className="flex justify-end gap-2">
        <Link href={cancelHref} className="crm-btn-ghost">
          Cancel
        </Link>
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </ActionForm>
  );
}
