import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { Download } from 'lucide-react';
import { ListSearch } from '@/components/admin/clients/ListSearch';
import { HrHeader } from '@/components/admin/hr/HrHeader';
import {
  Badge,
  EmptyState,
  FilterTabs,
  Pagination,
  Panel,
  Stat,
  StatusBadge,
  TableScroll,
  withQuery,
} from '@/components/admin/ui';
import {
  DEPARTMENTS,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
  USER_ROLES,
  employeeRef,
  labelOf,
} from '@/lib/crm/constants';
import { today } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { employeeCounts, employeeFilter, hrSummary, listEmployees } from '@/server/hr';

export const metadata: Metadata = { title: 'HR · Employees' };

const PATH = '/admin/hr';
const PAGE_SIZE = 50;

export default async function HrEmployeesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission('hr');
  const canSettings = hasPermission(user, 'settings');
  const params = await searchParams;
  const filter = employeeFilter(params);
  const { q, status, department } = filter;
  const date = today(new Date());

  const [counts, summary] = await Promise.all([employeeCounts(q, department), hrSummary(date)]);
  const total = status ? counts.byStatus[status] : counts.all;
  const page = Math.min(parseId(params.page) ?? 1, Math.max(1, Math.ceil(total / PAGE_SIZE)));
  const employees = total ? await listEmployees(filter, { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }) : [];

  return (
    <>
      <HrHeader
        active="employees"
        pendingLeaves={summary.pendingLeaves}
        canSettings={canSettings}
        actions={
          <>
            {total > 0 && (
              <a href={withQuery(`${PATH}/export`, { q, status, department })} className="crm-btn-secondary">
                <Download aria-hidden className="h-4 w-4" />
                Export CSV
              </a>
            )}
            <Link href="/admin/hr/new" className="crm-btn-primary">
              Add employee
            </Link>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Active employees" value={summary.activeEmployees} hint={`${summary.totalEmployees} total profiles`} />
        <Stat
          label="Present today"
          value={summary.presentToday}
          hint={summary.loggedToday ? `${summary.loggedToday} logged today` : 'No attendance logged today'}
          href="/admin/hr/attendance"
          tone={summary.presentToday > 0 ? 'success' : undefined}
        />
        <Stat
          label="Pending leaves"
          value={summary.pendingLeaves}
          hint={summary.pendingLeaves ? 'Waiting for review' : 'All caught up'}
          href="/admin/hr/leaves?status=pending"
          tone={summary.pendingLeaves > 0 ? 'warning' : undefined}
        />
        <Stat
          label="Active CRM logins"
          value={summary.activeUsers}
          hint={canSettings ? 'Manage roles & rules' : 'Signed-in team accounts'}
          href={canSettings ? '/admin/settings/team' : undefined}
        />
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          label="Employee status"
          items={[
            { label: 'All', href: withQuery(PATH, { q, department }), active: !status, count: counts.all },
            ...EMPLOYEE_STATUSES.map((s) => ({
              label: s.label,
              href: withQuery(PATH, { q, department, status: s.value }),
              active: status === s.value,
              count: counts.byStatus[s.value],
            })),
          ]}
        />
        <ListSearch
          path={PATH}
          q={q}
          placeholder="Search name, title, email, phone or E-0001"
          keep={{ status: status ?? '', department: department ?? '' }}
          clearHref={q && withQuery(PATH, { status, department })}
        />
      </div>

      <div className="mb-4">
        <FilterTabs
          label="Department"
          items={[
            { label: 'All departments', href: withQuery(PATH, { q, status }), active: !department },
            ...DEPARTMENTS.map((d) => ({
              label: d.label,
              href: withQuery(PATH, { q, status, department: d.value }),
              active: department === d.value,
            })),
          ]}
        />
      </div>

      <Panel flush>
        {employees.length === 0 ? (
          q || status || department ? (
            <EmptyState
              title="No employees match"
              action={
                <Link href={PATH} className="crm-btn-secondary">
                  Show all employees
                </Link>
              }
            >
              Try another search term or clear the filters.
            </EmptyState>
          ) : (
            <EmptyState
              title="No employees yet"
              action={
                <Link href="/admin/hr/new" className="crm-btn-primary">
                  Add first employee
                </Link>
              }
            >
              Add your studio team here to track profiles, attendance, leaves, and CRM access rules.
            </EmptyState>
          )
        ) : (
          <>
            <TableScroll label="Employees">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th scope="col">Employee</th>
                    <th scope="col" className="hidden sm:table-cell">
                      Department
                    </th>
                    <th scope="col" className="hidden md:table-cell">
                      Status
                    </th>
                    <th scope="col" className="hidden lg:table-cell">
                      CRM access
                    </th>
                    <th scope="col" className="num hidden xl:table-cell">
                      Salary
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="min-w-[11rem]">
                        <Link
                          href={`/admin/hr/${emp.id}`}
                          dir="auto"
                          className="block break-words text-start font-medium text-white underline-offset-4 hover:underline"
                        >
                          {emp.name}
                        </Link>
                        <span className="mt-0.5 block text-[13px] text-zinc-400">
                          {employeeRef(emp.id)}
                          {emp.job_title ? ` · ${emp.job_title}` : ''}
                          {` · ${labelOf(EMPLOYMENT_TYPES, emp.employment_type)}`}
                        </span>
                        <span className="mt-1.5 flex flex-wrap gap-1 md:hidden">
                          <StatusBadge options={EMPLOYEE_STATUSES} value={emp.status} />
                        </span>
                      </td>
                      <td className="hidden sm:table-cell">
                        <StatusBadge options={DEPARTMENTS} value={emp.department} />
                      </td>
                      <td className="hidden md:table-cell">
                        <StatusBadge options={EMPLOYEE_STATUSES} value={emp.status} />
                      </td>
                      <td className="hidden lg:table-cell">
                        {emp.user_id && emp.user_role ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge options={USER_ROLES} value={emp.user_role} />
                            {emp.user_is_active !== 1 && <Badge tone="danger">Deactivated</Badge>}
                          </div>
                        ) : (
                          <span className="text-[13px] text-zinc-500">No login</span>
                        )}
                      </td>
                      <td className="num hidden whitespace-nowrap xl:table-cell">
                        {emp.salary ? formatMoney(toCents(emp.salary), emp.currency) : <span className="text-zinc-500">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} path={PATH} query={{ q, status, department }} />
          </>
        )}
      </Panel>
    </>
  );
}
