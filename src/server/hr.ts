import 'server-only';
import {
  DEPARTMENTS,
  EMPLOYEE_STATUSES,
  LEAVE_STATUSES,
  isOneOf,
  type AttendanceStatus,
  type Currency,
  type Department,
  type EmployeeStatus,
  type EmploymentType,
  type LeaveKind,
  type LeaveStatus,
  type UserRole,
} from '@/lib/crm/constants';
import type { IsoDate } from '@/lib/crm/dates';
import { resolvePermissions, type Permissions } from '@/lib/crm/permissions';
import { db, like, type Db, type SqlParam } from './db';
import type { Choice } from './lookups';

// HR repository: employees, daily attendance and leave requests.
// Every caller starts with requirePermission('hr').

export interface Employee {
  id: number;
  user_id: number | null;
  user_email: string | null;
  user_role: UserRole | null;
  user_is_active: number | null;
  user_permissions: Permissions | null;
  name: string;
  email: string | null;
  phone: string | null;
  job_title: string | null;
  department: Department;
  employment_type: EmploymentType;
  status: EmployeeStatus;
  hire_date: IsoDate | null;
  end_date: IsoDate | null;
  salary: string | null;
  currency: Currency;
  national_id: string | null;
  address: string | null;
  emergency_contact: string | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

interface RawEmployee extends Omit<Employee, 'user_permissions'> {
  user_permissions_raw: string | null;
}

const mapEmployee = (row: RawEmployee): Employee => ({
  id: row.id,
  user_id: row.user_id,
  user_email: row.user_email,
  user_role: row.user_role,
  user_is_active: row.user_is_active,
  user_permissions: row.user_role ? resolvePermissions(row.user_role, row.user_permissions_raw) : null,
  name: row.name,
  email: row.email,
  phone: row.phone,
  job_title: row.job_title,
  department: row.department,
  employment_type: row.employment_type,
  status: row.status,
  hire_date: row.hire_date,
  end_date: row.end_date,
  salary: row.salary,
  currency: row.currency,
  national_id: row.national_id,
  address: row.address,
  emergency_contact: row.emergency_contact,
  notes: row.notes,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

const EMPLOYEE_SQL = `SELECT e.id, e.user_id, u.email AS user_email, u.role AS user_role, u.is_active AS user_is_active,
  u.permissions AS user_permissions_raw,
  e.name, e.email, e.phone, e.job_title, e.department, e.employment_type, e.status,
  e.hire_date, e.end_date, e.salary, e.currency, e.national_id, e.address, e.emergency_contact, e.notes,
  e.created_at, e.updated_at
  FROM employees e
  LEFT JOIN users u ON u.id = e.user_id`;

export interface EmployeeFilter {
  q: string;
  status: EmployeeStatus | null;
  department: Department | null;
}

export function employeeFilter(params: Record<string, string | string[] | undefined>): EmployeeFilter {
  const one = (k: string) => (typeof params[k] === 'string' ? params[k].trim() : '');
  const status = one('status');
  const department = one('department');
  return {
    q: one('q').slice(0, 100),
    status: isOneOf(EMPLOYEE_STATUSES, status) ? status : null,
    department: isOneOf(DEPARTMENTS, department) ? department : null,
  };
}

function employeeWhere(filter: EmployeeFilter): { sql: string; params: SqlParam[] } {
  const parts: string[] = [];
  const params: SqlParam[] = [];
  if (filter.status) {
    parts.push('e.status = ?');
    params.push(filter.status);
  }
  if (filter.department) {
    parts.push('e.department = ?');
    params.push(filter.department);
  }
  if (filter.q) {
    const term = like(filter.q);
    const idMatch = /^e-?0*(\d+)$/i.exec(filter.q);
    if (idMatch) {
      parts.push('(e.id = ? OR e.name LIKE ? OR e.email LIKE ? OR e.phone LIKE ? OR e.job_title LIKE ?)');
      params.push(Number(idMatch[1]), term, term, term, term);
    } else {
      parts.push('(e.name LIKE ? OR e.email LIKE ? OR e.phone LIKE ? OR e.job_title LIKE ?)');
      params.push(term, term, term, term);
    }
  }
  return { sql: parts.length ? `WHERE ${parts.join(' AND ')}` : '', params };
}

export async function employeeCounts(q: string, department: Department | null = null) {
  const { sql, params } = employeeWhere({ q, status: null, department });
  const rows = await db.rows<{ status: EmployeeStatus; n: number }>(
    `SELECT e.status, COUNT(*) AS n FROM employees e ${sql} GROUP BY e.status`,
    params
  );
  const byStatus: Record<EmployeeStatus, number> = {
    active: 0,
    probation: 0,
    on_leave: 0,
    resigned: 0,
    terminated: 0,
  };
  let all = 0;
  for (const r of rows) {
    const n = Number(r.n);
    byStatus[r.status] = n;
    all += n;
  }
  return { all, byStatus };
}

export async function listEmployees(
  filter: EmployeeFilter,
  page: { limit: number; offset: number }
): Promise<Employee[]> {
  const { sql, params } = employeeWhere(filter);
  const rows = await db.rows<RawEmployee>(
    `${EMPLOYEE_SQL} ${sql} ORDER BY FIELD(e.status, 'active', 'probation', 'on_leave', 'resigned', 'terminated'), e.name, e.id LIMIT ? OFFSET ?`,
    [...params, page.limit, page.offset]
  );
  return rows.map(mapEmployee);
}

export async function getEmployee(id: number): Promise<Employee | null> {
  const row = await db.row<RawEmployee>(`${EMPLOYEE_SQL} WHERE e.id = ?`, [id]);
  return row ? mapEmployee(row) : null;
}

export interface EmployeeValues {
  user_id: number | null;
  name: string;
  email: string | null;
  phone: string | null;
  job_title: string | null;
  department: Department;
  employment_type: EmploymentType;
  status: EmployeeStatus;
  hire_date: IsoDate | null;
  end_date: IsoDate | null;
  salary: string | null;
  currency: Currency;
  national_id: string | null;
  address: string | null;
  emergency_contact: string | null;
  notes: string | null;
}

export async function insertEmployee(values: EmployeeValues, createdBy: number, on: Db = db): Promise<number> {
  const { insertId } = await on.run(
    `INSERT INTO employees
      (user_id, name, email, phone, job_title, department, employment_type, status, hire_date, end_date,
       salary, currency, national_id, address, emergency_contact, notes, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      values.user_id,
      values.name,
      values.email,
      values.phone,
      values.job_title,
      values.department,
      values.employment_type,
      values.status,
      values.hire_date,
      values.end_date,
      values.salary,
      values.currency,
      values.national_id,
      values.address,
      values.emergency_contact,
      values.notes,
      createdBy,
    ]
  );
  return insertId;
}

export async function updateEmployee(id: number, values: EmployeeValues, on: Db = db): Promise<boolean> {
  const { affectedRows } = await on.run(
    `UPDATE employees SET
      user_id = ?, name = ?, email = ?, phone = ?, job_title = ?, department = ?, employment_type = ?, status = ?,
      hire_date = ?, end_date = ?, salary = ?, currency = ?, national_id = ?, address = ?, emergency_contact = ?, notes = ?
     WHERE id = ?`,
    [
      values.user_id,
      values.name,
      values.email,
      values.phone,
      values.job_title,
      values.department,
      values.employment_type,
      values.status,
      values.hire_date,
      values.end_date,
      values.salary,
      values.currency,
      values.national_id,
      values.address,
      values.emergency_contact,
      values.notes,
      id,
    ]
  );
  return affectedRows > 0;
}

export const deleteEmployee = (id: number) => db.run('DELETE FROM employees WHERE id = ?', [id]);

/** CRM users not yet linked to another employee profile. */
export async function unlinkedUserChoices(includeUserId?: number | null): Promise<Choice[]> {
  const rows = await db.rows<{ id: number; name: string; email: string; role: UserRole }>(
    `SELECT u.id, u.name, u.email, u.role FROM users u
     LEFT JOIN employees e ON e.user_id = u.id
     WHERE e.id IS NULL ${includeUserId ? 'OR u.id = ?' : ''}
     ORDER BY u.is_active DESC, u.name, u.id`,
    includeUserId ? [includeUserId] : []
  );
  return rows.map((u) => ({
    value: String(u.id),
    label: u.name,
    hint: u.email,
  }));
}

export async function employeeChoices(): Promise<Choice[]> {
  const rows = await db.rows<{ id: number; name: string; job_title: string | null; department: Department }>(
    `SELECT id, name, job_title, department FROM employees
     WHERE status IN ('active', 'probation', 'on_leave')
     ORDER BY name, id LIMIT 1000`
  );
  return rows.map((e) => ({
    value: String(e.id),
    label: e.name,
    hint: e.job_title ?? e.department,
  }));
}

/* ---------------------------------------------------------------- Attendance */

export interface DailyAttendance {
  employee_id: number;
  employee_name: string;
  job_title: string | null;
  department: Department;
  employee_status: EmployeeStatus;
  attendance_id: number | null;
  status: AttendanceStatus | null;
  check_in: string | null;
  check_out: string | null;
  notes: string | null;
}

export const listAttendanceForDate = (workDate: IsoDate) =>
  db.rows<DailyAttendance>(
    `SELECT e.id AS employee_id, e.name AS employee_name, e.job_title, e.department, e.status AS employee_status,
       a.id AS attendance_id, a.status, a.check_in, a.check_out, a.notes
     FROM employees e
     LEFT JOIN hr_attendance a ON a.employee_id = e.id AND a.work_date = ?
     WHERE e.status IN ('active', 'probation', 'on_leave') OR a.id IS NOT NULL
     ORDER BY e.name, e.id`,
    [workDate]
  );

export interface EmployeeAttendanceRecord {
  id: number;
  work_date: IsoDate;
  status: AttendanceStatus;
  check_in: string | null;
  check_out: string | null;
  notes: string | null;
}

export const listEmployeeAttendance = (employeeId: number, limit = 20) =>
  db.rows<EmployeeAttendanceRecord>(
    `SELECT id, work_date, status, check_in, check_out, notes
     FROM hr_attendance WHERE employee_id = ?
     ORDER BY work_date DESC, id DESC LIMIT ?`,
    [employeeId, limit]
  );

export const upsertAttendance = (
  values: {
    employee_id: number;
    work_date: IsoDate;
    status: AttendanceStatus;
    check_in: string | null;
    check_out: string | null;
    notes: string | null;
  },
  actorId: number
) =>
  db.run(
    `INSERT INTO hr_attendance (employee_id, work_date, status, check_in, check_out, notes, recorded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       status = VALUES(status),
       check_in = VALUES(check_in),
       check_out = VALUES(check_out),
       notes = VALUES(notes),
       recorded_by = VALUES(recorded_by)`,
    [values.employee_id, values.work_date, values.status, values.check_in, values.check_out, values.notes, actorId]
  );

export const deleteAttendance = (id: number) => db.run('DELETE FROM hr_attendance WHERE id = ?', [id]);

/* ---------------------------------------------------------------- Leaves */

export interface LeaveRecord {
  id: number;
  employee_id: number;
  employee_name: string;
  department: Department;
  kind: LeaveKind;
  start_date: IsoDate;
  end_date: IsoDate;
  days: string;
  status: LeaveStatus;
  reason: string | null;
  reviewer_name: string | null;
  reviewed_at: Date | null;
  created_at: Date;
}

const LEAVE_SQL = `SELECT l.id, l.employee_id, e.name AS employee_name, e.department,
  l.kind, l.start_date, l.end_date, l.days, l.status, l.reason,
  r.name AS reviewer_name, l.reviewed_at, l.created_at
  FROM hr_leaves l
  JOIN employees e ON e.id = l.employee_id
  LEFT JOIN users r ON r.id = l.reviewed_by`;

export async function leaveCounts() {
  const rows = await db.rows<{ status: LeaveStatus; n: number }>(
    'SELECT status, COUNT(*) AS n FROM hr_leaves GROUP BY status'
  );
  const byStatus: Record<LeaveStatus, number> = { pending: 0, approved: 0, rejected: 0, cancelled: 0 };
  let all = 0;
  for (const r of rows) {
    const n = Number(r.n);
    byStatus[r.status] = n;
    all += n;
  }
  return { all, byStatus };
}

export function listLeaves(status: LeaveStatus | null, limit = 100, offset = 0) {
  const valid = status && isOneOf(LEAVE_STATUSES, status) ? status : null;
  return db.rows<LeaveRecord>(
    `${LEAVE_SQL} ${valid ? 'WHERE l.status = ?' : ''}
     ORDER BY FIELD(l.status, 'pending', 'approved', 'rejected', 'cancelled'), l.start_date DESC, l.id DESC
     LIMIT ? OFFSET ?`,
    valid ? [valid, limit, offset] : [limit, offset]
  );
}

export const listEmployeeLeaves = (employeeId: number, limit = 20) =>
  db.rows<LeaveRecord>(
    `${LEAVE_SQL} WHERE l.employee_id = ? ORDER BY l.start_date DESC, l.id DESC LIMIT ?`,
    [employeeId, limit]
  );

export async function insertLeave(
  values: {
    employee_id: number;
    kind: LeaveKind;
    start_date: IsoDate;
    end_date: IsoDate;
    days: number;
    status: LeaveStatus;
    reason: string | null;
  },
  actorId: number
): Promise<number> {
  const reviewed = values.status === 'approved' || values.status === 'rejected';
  const { insertId } = await db.run(
    `INSERT INTO hr_leaves (employee_id, kind, start_date, end_date, days, status, reason, reviewed_by, reviewed_at, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      values.employee_id,
      values.kind,
      values.start_date,
      values.end_date,
      values.days.toFixed(1),
      values.status,
      values.reason,
      reviewed ? actorId : null,
      reviewed ? new Date() : null,
      actorId,
    ]
  );
  return insertId;
}

export const reviewLeave = (id: number, status: LeaveStatus, actorId: number) =>
  db.run('UPDATE hr_leaves SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?', [
    status,
    actorId,
    new Date(),
    id,
  ]);

export const deleteLeave = (id: number) => db.run('DELETE FROM hr_leaves WHERE id = ?', [id]);

/* ---------------------------------------------------------------- Summary */

export async function hrSummary(date: IsoDate) {
  const [emp, att, leaves, users] = await Promise.all([
    db.row<{ active: number; total: number }>(
      "SELECT COUNT(*) AS total, SUM(status IN ('active', 'probation')) AS active FROM employees"
    ),
    db.row<{ logged: number; present: number }>(
      "SELECT COUNT(*) AS logged, SUM(status IN ('present', 'remote', 'late', 'half_day')) AS present FROM hr_attendance WHERE work_date = ?",
      [date]
    ),
    db.row<{ pending: number }>("SELECT COUNT(*) AS pending FROM hr_leaves WHERE status = 'pending'"),
    db.row<{ active: number }>('SELECT COUNT(*) AS active FROM users WHERE is_active = 1'),
  ]);
  return {
    activeEmployees: Number(emp?.active ?? 0),
    totalEmployees: Number(emp?.total ?? 0),
    presentToday: Number(att?.present ?? 0),
    loggedToday: Number(att?.logged ?? 0),
    pendingLeaves: Number(leaves?.pending ?? 0),
    activeUsers: Number(users?.active ?? 0),
  };
}
