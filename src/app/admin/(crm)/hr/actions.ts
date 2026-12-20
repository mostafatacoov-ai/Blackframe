'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import {
  ATTENDANCE_STATUSES,
  DEPARTMENTS,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
  LEAVE_KINDS,
  LEAVE_STATUSES,
  USER_ROLES,
} from '@/lib/crm/constants';
import { ALL_PERMISSIONS, hasPermission, isPermissionSubset, PERMISSION_KEYS, type Permissions } from '@/lib/crm/permissions';
import { runAction } from '@/server/action';
import { hashPassword } from '@/server/auth/password';
import { requirePermission } from '@/server/auth/session';
import { isDuplicateKey, transaction } from '@/server/db';
import { readForm } from '@/server/form';
import * as hr from '@/server/hr';
import * as users from '@/server/users';

const refresh = () => revalidatePath('/admin', 'layout');
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function readEmployee(f: ReturnType<typeof readForm>, emailRequired: boolean): hr.EmployeeValues {
  const hire_date = f.date('hire_date', 'Hire date');
  const end_date = f.date('end_date', 'End date');
  if (hire_date && end_date && end_date < hire_date) {
    f.fail('end_date', 'End date must be on or after the hire date.');
  }
  return {
    user_id: f.id('user_id', 'CRM user'),
    name: f.text('name', 'Full name', { required: true, max: 160 }),
    email: f.email('email', 'Email', { required: emailRequired }),
    phone: f.phone('phone', 'Phone'),
    job_title: f.text('job_title', 'Job title', { max: 120 }),
    department: f.option('department', 'Department', DEPARTMENTS, 'engineering'),
    employment_type: f.option('employment_type', 'Employment type', EMPLOYMENT_TYPES, 'full_time'),
    status: f.option('status', 'Status', EMPLOYEE_STATUSES, 'active'),
    hire_date,
    end_date,
    salary: f.money('salary', 'Monthly salary'),
    currency: f.currency(),
    national_id: f.text('national_id', 'National ID', { max: 80 }),
    address: f.text('address', 'Address', { max: 500 }),
    emergency_contact: f.text('emergency_contact', 'Emergency contact', { max: 200 }),
    notes: f.text('notes', 'Notes', { max: 10_000 }),
  };
}

function readPermissions(f: ReturnType<typeof readForm>, role: string): Permissions {
  if (role === 'owner') return { ...ALL_PERMISSIONS };
  const perms = {} as Permissions;
  for (const key of PERMISSION_KEYS) perms[key] = f.checkbox(`perm_${key}`);
  return perms;
}

export async function createEmployee(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('hr');
    const f = readForm(formData);
    const wantsLogin = f.checkbox('create_login');
    const canCreateLogin = hasPermission(actor, 'settings');
    if (wantsLogin && !canCreateLogin) {
      return failure('You need Settings & users permission to create a CRM login.');
    }

    const values = readEmployee(f, wantsLogin);
    const loginRole = wantsLogin ? f.option('login_role', 'CRM role', USER_ROLES, 'staff') : 'staff';
    const loginPermissions = wantsLogin ? readPermissions(f, loginRole) : null;
    const loginPassword = wantsLogin ? users.readNewPassword(f, formData, 'login_password') : '';
    if (wantsLogin && loginRole === 'owner' && actor.role !== 'owner') {
      f.fail('login_role', 'Only an admin can create another admin account.');
    } else if (wantsLogin && loginPermissions && !isPermissionSubset(actor, loginPermissions)) {
      return failure('You can only grant permissions that your own account already holds.');
    }
    if (f.invalid) return f.error();

    const passwordHash = wantsLogin ? await hashPassword(loginPassword) : '';
    let id: number;
    try {
      id = await transaction(async (tx) => {
        let userId = values.user_id;
        if (wantsLogin && values.email && loginPermissions) {
          userId = await users.insertMember(
            {
              name: values.name.slice(0, 120),
              email: values.email,
              role: loginRole,
              permissions: loginPermissions,
              passwordHash,
            },
            tx
          );
        }
        return hr.insertEmployee({ ...values, user_id: userId }, actor.id, tx);
      });
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      if (wantsLogin) {
        f.fail('email', 'Someone already has a CRM login with this email address.');
      } else {
        f.fail('user_id', 'That CRM account is already linked to another employee.');
      }
      return f.error();
    }

    refresh();
    redirect(`/admin/hr/${id}?flash=created`);
  });
}

export async function saveEmployee(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('hr');
    const f = readForm(formData);
    const id = f.id('id', 'Employee', { required: true });
    if (!id) return failure('This employee no longer exists.');
    const values = readEmployee(f, false);
    if (f.invalid) return f.error();

    try {
      const ok = await hr.updateEmployee(id, values);
      if (!ok) return failure('This employee no longer exists.');
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      f.fail('user_id', 'That CRM account is already linked to another employee.');
      return f.error();
    }

    refresh();
    redirect(`/admin/hr/${id}?flash=saved`);
  });
}

export async function removeEmployee(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('hr');
    const f = readForm(formData);
    const id = f.id('id', 'Employee', { required: true });
    if (!id) return failure('This employee no longer exists.');
    await hr.deleteEmployee(id);
    refresh();
    redirect('/admin/hr?flash=deleted');
  });
}

export async function recordAttendance(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('hr');
    const f = readForm(formData);
    const employee_id = f.id('employee_id', 'Employee', { required: true });
    const work_date = f.date('work_date', 'Date', { required: true });
    const status = f.option('status', 'Status', ATTENDANCE_STATUSES, 'present');
    const check_in = f.text('check_in', 'Check in', { max: 5 });
    const check_out = f.text('check_out', 'Check out', { max: 5 });
    const notes = f.text('notes', 'Notes', { max: 500 });

    if (check_in && !TIME_RE.test(check_in)) f.fail('check_in', 'Use HH:MM format.');
    if (check_out && !TIME_RE.test(check_out)) f.fail('check_out', 'Use HH:MM format.');
    if (f.invalid || !employee_id || !work_date) return f.error();

    await hr.upsertAttendance({ employee_id, work_date, status, check_in, check_out, notes }, actor.id);
    refresh();
    return success('Attendance saved.');
  });
}

export async function removeAttendance(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('hr');
    const f = readForm(formData);
    const id = f.id('id', 'Attendance entry', { required: true });
    if (!id) return failure('Entry not found.');
    await hr.deleteAttendance(id);
    refresh();
    return success('Attendance entry removed.');
  });
}

export async function createLeave(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('hr');
    const f = readForm(formData);
    const employee_id = f.id('employee_id', 'Employee', { required: true });
    const kind = f.option('kind', 'Leave type', LEAVE_KINDS, 'annual');
    const start_date = f.date('start_date', 'Start date', { required: true });
    const end_date = f.date('end_date', 'End date', { required: true });
    const status = f.option('status', 'Status', LEAVE_STATUSES, 'pending');
    const reason = f.text('reason', 'Reason', { max: 2000 });

    if (start_date && end_date && end_date < start_date) {
      f.fail('end_date', 'End date must be on or after start date.');
    }

    const rawDays = f.raw('days');
    let days = 1;
    if (rawDays) {
      const parsed = Number(rawDays);
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 365) {
        f.fail('days', 'Enter a valid number of days (e.g. 0.5, 1, 3).');
      } else {
        days = Math.round(parsed * 2) / 2;
      }
    } else if (start_date && end_date) {
      const ms = new Date(`${end_date}T00:00:00Z`).getTime() - new Date(`${start_date}T00:00:00Z`).getTime();
      days = Math.max(1, Math.floor(ms / 86_400_000) + 1);
    }

    if (f.invalid || !employee_id || !start_date || !end_date) return f.error();

    await hr.insertLeave({ employee_id, kind, start_date, end_date, days, status, reason }, actor.id);
    refresh();
    redirect('/admin/hr/leaves?flash=created');
  });
}

export async function setLeaveStatus(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('hr');
    const f = readForm(formData);
    const id = f.id('id', 'Leave request', { required: true });
    const status = f.option('status', 'Status', LEAVE_STATUSES);
    if (!id || f.invalid) return failure('Invalid leave request.');

    await hr.reviewLeave(id, status, actor.id);
    refresh();
    return success(`Leave marked as ${status}.`);
  });
}

export async function removeLeave(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('hr');
    const f = readForm(formData);
    const id = f.id('id', 'Leave request', { required: true });
    if (!id) return failure('Leave request not found.');
    await hr.deleteLeave(id);
    refresh();
    return success('Leave request deleted.');
  });
}
