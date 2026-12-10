import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { ActionButton } from '@/components/admin/form';
import { HrHeader } from '@/components/admin/hr/HrHeader';
import { EmptyState, FilterTabs, Panel, StatusBadge, TableScroll, withQuery } from '@/components/admin/ui';
import { DEPARTMENTS, LEAVE_KINDS, LEAVE_STATUSES, isOneOf, labelOf } from '@/lib/crm/constants';
import { formatDate } from '@/lib/crm/dates';
import { hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { leaveCounts, listLeaves } from '@/server/hr';
import { removeLeave, setLeaveStatus } from '../actions';

export const metadata: Metadata = { title: 'HR · Leaves' };

const PATH = '/admin/hr/leaves';

export default async function LeavesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const user = await requirePermission('hr');
  const raw = (await searchParams).status;
  const status = typeof raw === 'string' && isOneOf(LEAVE_STATUSES, raw) ? raw : null;

  const [counts, leaves] = await Promise.all([leaveCounts(), listLeaves(status, 100, 0)]);

  return (
    <>
      <HrHeader
        active="leaves"
        pendingLeaves={counts.byStatus.pending}
        canSettings={hasPermission(user, 'settings')}
        actions={
          <Link href="/admin/hr/leaves/new" className="crm-btn-primary">
            New leave request
          </Link>
        }
      />

      <div className="mb-4">
        <FilterTabs
          label="Leave status"
          items={[
            { label: 'All', href: PATH, active: !status, count: counts.all },
            ...LEAVE_STATUSES.map((s) => ({
              label: s.label,
              href: withQuery(PATH, { status: s.value }),
              active: status === s.value,
              count: counts.byStatus[s.value],
            })),
          ]}
        />
      </div>

      <Panel flush>
        {leaves.length === 0 ? (
          <EmptyState
            title={status ? 'No leave requests with this status' : 'No leave requests yet'}
            action={
              <Link href="/admin/hr/leaves/new" className="crm-btn-primary">
                Log leave request
              </Link>
            }
          >
            Track annual, sick, casual and unpaid leaves for your team here.
          </EmptyState>
        ) : (
          <TableScroll label="Leave requests">
            <table className="crm-table">
              <thead>
                <tr>
                  <th scope="col">Employee</th>
                  <th scope="col">Type</th>
                  <th scope="col">Dates</th>
                  <th scope="col" className="num">
                    Days
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-end">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <Link
                        href={`/admin/hr/${l.employee_id}`}
                        dir="auto"
                        className="font-medium text-white underline-offset-4 hover:underline"
                      >
                        {l.employee_name}
                      </Link>
                      <span className="mt-0.5 block text-[13px] text-zinc-400">
                        {labelOf(DEPARTMENTS, l.department)}
                        {l.reason ? ` · ${l.reason}` : ''}
                      </span>
                    </td>
                    <td>
                      <StatusBadge options={LEAVE_KINDS} value={l.kind} />
                    </td>
                    <td className="whitespace-nowrap">
                      {formatDate(l.start_date)} – {formatDate(l.end_date)}
                    </td>
                    <td className="num">{Number(l.days)}</td>
                    <td>
                      <StatusBadge options={LEAVE_STATUSES} value={l.status} />
                      {l.reviewer_name && (
                        <span className="mt-0.5 block text-xs text-zinc-400">by {l.reviewer_name}</span>
                      )}
                    </td>
                    <td className="text-end">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        {l.status === 'pending' && (
                          <>
                            <ActionButton
                              action={setLeaveStatus}
                              fields={{ id: l.id, status: 'approved' }}
                              variant="secondary"
                              className="h-7 px-2.5 text-xs"
                            >
                              Approve
                            </ActionButton>
                            <ActionButton
                              action={setLeaveStatus}
                              fields={{ id: l.id, status: 'rejected' }}
                              variant="ghost"
                              className="h-7 px-2.5 text-xs text-rose-300"
                            >
                              Reject
                            </ActionButton>
                          </>
                        )}
                        <ActionButton
                          action={removeLeave}
                          fields={{ id: l.id }}
                          variant="ghost"
                          className="h-7 px-2 text-xs text-zinc-400"
                          confirm={{
                            title: 'Delete this leave record?',
                            confirmLabel: 'Delete',
                            danger: true,
                          }}
                        >
                          Delete
                        </ActionButton>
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
