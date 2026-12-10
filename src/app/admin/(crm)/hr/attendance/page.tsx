import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ActionButton, ActionForm, Field, Input, Select, SubmitButton } from '@/components/admin/form';
import { HrHeader } from '@/components/admin/hr/HrHeader';
import { EmptyState, Panel, Stat, StatusBadge, TableScroll, withQuery } from '@/components/admin/ui';
import { ATTENDANCE_STATUSES, DEPARTMENTS, labelOf } from '@/lib/crm/constants';
import { addDays, formatDate, isValidIsoDate, today, type IsoDate } from '@/lib/crm/dates';
import { hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { hrSummary, listAttendanceForDate } from '@/server/hr';
import { recordAttendance, removeAttendance } from '../actions';

export const metadata: Metadata = { title: 'HR · Attendance' };

const PATH = '/admin/hr/attendance';

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const user = await requirePermission('hr');
  const rawDate = (await searchParams).date;
  const current = today(new Date());
  const workDate: IsoDate = typeof rawDate === 'string' && isValidIsoDate(rawDate) ? rawDate : current;

  const [rows, summary] = await Promise.all([listAttendanceForDate(workDate), hrSummary(workDate)]);
  const presentCount = rows.filter((r) => r.status && ['present', 'remote', 'late', 'half_day'].includes(r.status)).length;
  const absentCount = rows.filter((r) => r.status === 'absent').length;
  const onLeaveCount = rows.filter((r) => r.status === 'on_leave').length;
  const unloggedCount = rows.filter((r) => !r.status).length;

  return (
    <>
      <HrHeader
        active="attendance"
        pendingLeaves={summary.pendingLeaves}
        canSettings={hasPermission(user, 'settings')}
        actions={
          <div className="flex items-center gap-1.5">
            <Link
              href={withQuery(PATH, { date: addDays(workDate, -1) })}
              aria-label="Previous day"
              className="crm-btn-icon"
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
            <form action={PATH} className="flex items-center gap-1.5">
              <input
                type="date"
                name="date"
                defaultValue={workDate}
                aria-label="Attendance date"
                className="crm-input h-9 w-40"
              />
              <button type="submit" className="crm-btn-secondary h-9">
                Go
              </button>
            </form>
            <Link
              href={withQuery(PATH, { date: addDays(workDate, 1) })}
              aria-label="Next day"
              className="crm-btn-icon"
            >
              <ChevronRight className="h-4 w-4" />
            </Link>
            {workDate !== current && (
              <Link href={PATH} className="crm-btn-ghost h-9">
                Today
              </Link>
            )}
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Present / Remote" value={presentCount} tone="success" />
        <Stat label="On leave" value={onLeaveCount} tone="accent" />
        <Stat label="Absent" value={absentCount} tone={absentCount > 0 ? 'danger' : undefined} />
        <Stat label="Not logged yet" value={unloggedCount} />
      </div>

      {rows.length > 0 && (
        <Panel title={`Log attendance · ${formatDate(workDate)}`} className="mb-5">
          <ActionForm action={recordAttendance} label="Log attendance" className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <input type="hidden" name="work_date" value={workDate} />
            <Field name="employee_id" label="Employee" required className="lg:col-span-2">
              <Select
                name="employee_id"
                options={rows.map((r) => ({ value: String(r.employee_id), label: r.employee_name }))}
              />
            </Field>
            <Field name="status" label="Status" required>
              <Select name="status" options={ATTENDANCE_STATUSES} defaultValue="present" />
            </Field>
            <Field name="check_in" label="Check in">
              <Input name="check_in" type="time" dir="ltr" defaultValue="09:00" />
            </Field>
            <Field name="check_out" label="Check out">
              <Input name="check_out" type="time" dir="ltr" defaultValue="17:00" />
            </Field>
            <div className="flex items-end">
              <SubmitButton className="w-full">Save</SubmitButton>
            </div>
            <Field name="notes" label="Notes" className="sm:col-span-2 lg:col-span-6">
              <Input name="notes" placeholder="Optional note (e.g. worked remotely, client visit)" maxLength={500} />
            </Field>
          </ActionForm>
        </Panel>
      )}

      <Panel title={`Daily sheet · ${formatDate(workDate)}`} flush>
        {rows.length === 0 ? (
          <EmptyState
            title="No active employees"
            action={
              <Link href="/admin/hr/new" className="crm-btn-primary">
                Add employee
              </Link>
            }
          >
            Add employees first to start logging daily attendance.
          </EmptyState>
        ) : (
          <TableScroll label="Daily attendance">
            <table className="crm-table">
              <thead>
                <tr>
                  <th scope="col">Employee</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="hidden sm:table-cell">
                    Hours
                  </th>
                  <th scope="col" className="hidden md:table-cell">
                    Notes
                  </th>
                  <th scope="col" className="text-end">
                    Quick mark
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.employee_id}>
                    <td>
                      <Link
                        href={`/admin/hr/${r.employee_id}`}
                        dir="auto"
                        className="font-medium text-white underline-offset-4 hover:underline"
                      >
                        {r.employee_name}
                      </Link>
                      <span className="mt-0.5 block text-[13px] text-zinc-400">
                        {labelOf(DEPARTMENTS, r.department)}
                        {r.job_title ? ` · ${r.job_title}` : ''}
                      </span>
                    </td>
                    <td>
                      {r.status ? (
                        <StatusBadge options={ATTENDANCE_STATUSES} value={r.status} />
                      ) : (
                        <span className="text-[13px] text-zinc-500">Not logged</span>
                      )}
                    </td>
                    <td dir="ltr" className="hidden whitespace-nowrap tabular-nums text-zinc-300 sm:table-cell">
                      {r.check_in || r.check_out ? `${r.check_in ?? '—'} – ${r.check_out ?? '—'}` : '—'}
                    </td>
                    <td className="hidden max-w-xs truncate text-zinc-400 md:table-cell">{r.notes ?? '—'}</td>
                    <td className="text-end">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        <ActionButton
                          action={recordAttendance}
                          fields={{ employee_id: r.employee_id, work_date: workDate, status: 'present', check_in: '09:00', check_out: '17:00' }}
                          variant="ghost"
                          className="h-7 px-2 text-xs"
                        >
                          Present
                        </ActionButton>
                        <ActionButton
                          action={recordAttendance}
                          fields={{ employee_id: r.employee_id, work_date: workDate, status: 'remote', check_in: '09:00', check_out: '17:00' }}
                          variant="ghost"
                          className="h-7 px-2 text-xs"
                        >
                          Remote
                        </ActionButton>
                        <ActionButton
                          action={recordAttendance}
                          fields={{ employee_id: r.employee_id, work_date: workDate, status: 'absent' }}
                          variant="ghost"
                          className="h-7 px-2 text-xs text-rose-300"
                        >
                          Absent
                        </ActionButton>
                        {r.attendance_id && (
                          <ActionButton
                            action={removeAttendance}
                            fields={{ id: r.attendance_id }}
                            variant="ghost"
                            className="h-7 px-2 text-xs text-zinc-400"
                          >
                            Clear
                          </ActionButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
      </Panel>
    </>
  );
}
