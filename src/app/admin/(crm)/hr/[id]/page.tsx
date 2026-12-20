import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { notFound } from 'next/navigation';
import { mailtoUrl } from '@/components/admin/clients/ContactActions';
import { Badge, Details, EmptyState, PageHeader, Panel, StatusBadge, TableScroll } from '@/components/admin/ui';
import {
  ATTENDANCE_STATUSES,
  DEPARTMENTS,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
  LEAVE_KINDS,
  LEAVE_STATUSES,
  USER_ROLES,
  employeeRef,
  labelOf,
} from '@/lib/crm/constants';
import { formatDate } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { telUrl } from '@/lib/crm/phone';
import { enabledPermissions, hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { getEmployee, listEmployeeAttendance, listEmployeeLeaves } from '@/server/hr';

export const metadata: Metadata = { title: 'Employee' };

export default async function EmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requirePermission('hr');
  const canSettings = hasPermission(actor, 'settings');
  const id = parseId((await params).id);
  const employee = id && (await getEmployee(id));
  if (!employee) notFound();

  const [attendance, leaves] = await Promise.all([listEmployeeAttendance(employee.id, 15), listEmployeeLeaves(employee.id, 15)]);
  const perms =
    employee.user_role && employee.user_permissions
      ? enabledPermissions(employee.user_role, employee.user_permissions)
      : [];

  return (
    <>
      <PageHeader
        back={{ href: '/admin/hr', label: 'Employees' }}
        title={employee.name}
        description={`${employeeRef(employee.id)}${employee.job_title ? ` · ${employee.job_title}` : ''}`}
        badges={
          <>
            <StatusBadge options={EMPLOYEE_STATUSES} value={employee.status} />
            <StatusBadge options={DEPARTMENTS} value={employee.department} />
          </>
        }
        actions={
          <>
            <Link href={`/admin/hr/leaves/new?employee=${employee.id}`} className="crm-btn-secondary">
              Log leave
            </Link>
            <Link href={`/admin/hr/${employee.id}/edit`} className="crm-btn-primary">
              Edit
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-5">
          <Panel title="Profile">
            <Details
              rows={[
                ['Employee ID', employeeRef(employee.id)],
                ['Job title', employee.job_title],
                ['Department', labelOf(DEPARTMENTS, employee.department)],
                ['Type', labelOf(EMPLOYMENT_TYPES, employee.employment_type)],
                ['Email', employee.email && <a href={mailtoUrl(employee.email)} dir="ltr" className="crm-link break-all">{employee.email}</a>],
                ['Phone', employee.phone && <a href={telUrl(employee.phone)} dir="ltr" className="crm-link tabular-nums">{employee.phone}</a>],
                ['Hire date', employee.hire_date && formatDate(employee.hire_date)],
                ['End date', employee.end_date && formatDate(employee.end_date)],
                ['Salary', employee.salary && formatMoney(toCents(employee.salary), employee.currency)],
                ['National ID', employee.national_id],
                ['Address', employee.address],
                ['Emergency', employee.emergency_contact],
              ]}
            />
            {employee.notes && (
              <div className="mt-4 border-t border-[color:var(--crm-line)] pt-4">
                <p className="mb-1 text-xs font-medium text-zinc-400">Notes</p>
                <p dir="auto" className="whitespace-pre-wrap text-sm text-zinc-200">
                  {employee.notes}
                </p>
              </div>
            )}
          </Panel>

          <Panel
            title="CRM access & rules"
            actions={
              canSettings &&
              (employee.user_id ? (
                <Link href={`/admin/settings/team/${employee.user_id}`} className="crm-btn-secondary">
                  Edit rules
                </Link>
              ) : (
                <Link href={`/admin/settings/team/new?employee=${employee.id}`} className="crm-btn-primary">
                  Create CRM login
                </Link>
              ))
            }
          >
            {employee.user_id && employee.user_role ? (
              <div className="space-y-3">
                <Details
                  rows={[
                    ['Sign-in email', <span key="email" dir="ltr">{employee.user_email}</span>],
                    [
                      'Role',
                      <span key="role" className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge options={USER_ROLES} value={employee.user_role} />
                        {employee.user_is_active !== 1 && <Badge tone="danger">Deactivated</Badge>}
                      </span>,
                    ],
                  ]}
                />
                <div className="border-t border-[color:var(--crm-line)] pt-3">
                  <p className="mb-2 text-xs font-medium text-zinc-400">Allowed modules</p>
                  {employee.user_role === 'owner' ? (
                    <Badge tone="accent">Full access (all modules)</Badge>
                  ) : perms.length === 0 ? (
                    <p className="text-sm text-zinc-400">Dashboard only</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {perms.map((p) => (
                        <Badge key={p.key} tone="neutral">
                          {p.label}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-zinc-400">
                This employee does not have a CRM login yet.
                {canSettings && ' Click "Create CRM login" to give them access with custom rules.'}
              </p>
            )}
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel
            title="Recent attendance"
            flush
            actions={
              <Link href="/admin/hr/attendance" className="crm-link text-[13px]">
                Open attendance
              </Link>
            }
          >
            {attendance.length === 0 ? (
              <EmptyState title="No attendance logged yet">
                Attendance records for this employee will appear here.
              </EmptyState>
            ) : (
              <TableScroll label="Recent attendance">
                <table className="crm-table">
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Status</th>
                      <th scope="col">Hours</th>
                      <th scope="col" className="hidden sm:table-cell">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((row) => (
                      <tr key={row.id}>
                        <td className="whitespace-nowrap">{formatDate(row.work_date)}</td>
                        <td>
                          <StatusBadge options={ATTENDANCE_STATUSES} value={row.status} />
                        </td>
                        <td dir="ltr" className="whitespace-nowrap tabular-nums text-zinc-300">
                          {row.check_in || row.check_out ? `${row.check_in ?? '—'} – ${row.check_out ?? '—'}` : '—'}
                        </td>
                        <td className="hidden text-zinc-400 sm:table-cell">{row.notes ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableScroll>
            )}
          </Panel>

          <Panel
            title="Leave history"
            flush
            actions={
              <Link href={`/admin/hr/leaves/new?employee=${employee.id}`} className="crm-link text-[13px]">
                New leave request
              </Link>
            }
          >
            {leaves.length === 0 ? (
              <EmptyState title="No leave requests">Leave records for this employee will appear here.</EmptyState>
            ) : (
              <TableScroll label="Leave history">
                <table className="crm-table">
                  <thead>
                    <tr>
                      <th scope="col">Type</th>
                      <th scope="col">Dates</th>
                      <th scope="col" className="num">
                        Days
                      </th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaves.map((l) => (
                      <tr key={l.id}>
                        <td>
                          <StatusBadge options={LEAVE_KINDS} value={l.kind} />
                        </td>
                        <td className="whitespace-nowrap text-zinc-200">
                          {formatDate(l.start_date)} – {formatDate(l.end_date)}
                        </td>
                        <td className="num">{Number(l.days)}</td>
                        <td>
                          <StatusBadge options={LEAVE_STATUSES} value={l.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableScroll>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
