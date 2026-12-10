import Link from '@/components/admin/Link';
import { AREAS, requestHref, type Area } from '@/lib/crm/areas';
import { REQUEST_SOURCES, REQUEST_STATUSES, SERVICE_TYPES, labelOf, requestRef } from '@/lib/crm/constants';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { requestPrintSummary } from '@/lib/crm/print';
import { parseExtra } from '@/server/notifications';
import type { RequestListRow } from '@/server/requests';
import { Badge, StatusBadge, TableScroll } from '../ui';
import { followUpLabel } from './follow-up';

/** Phones get the name, what it's about and the status; the other columns appear as there is room. */
export function RequestTable({ area, rows }: { area: Area; rows: RequestListRow[] }) {
  return (
    <TableScroll label={AREAS[area].requests}>
      <table className="crm-table">
        <thead>
          <tr>
            <th scope="col">Request</th>
            <th scope="col" className="hidden md:table-cell">
              {area === 'printing' ? 'Quantity and size' : 'Service'}
            </th>
            <th scope="col">Status</th>
            <th scope="col" className="hidden xl:table-cell">
              Source
            </th>
            <th scope="col" className="num hidden lg:table-cell">
              Estimated value
            </th>
            <th scope="col" className="hidden md:table-cell">
              Follow-up
            </th>
            <th scope="col" className="hidden sm:table-cell">
              Received
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const followUp = followUpLabel(r.follow_up_at, r.status);
            // Everything in the other list is 3D printing, so there the service says nothing.
            const about = area === 'printing' ? requestPrintSummary(parseExtra(r.extra)) : labelOf(SERVICE_TYPES, r.type);
            return (
              <tr key={r.id}>
                <td className="min-w-[11rem]">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Link
                      href={requestHref(r)}
                      dir="auto"
                      className="break-words font-medium text-white underline-offset-4 hover:underline"
                    >
                      {r.name}
                    </Link>
                    {r.is_24h === 1 && <Badge tone="accent">24-hour</Badge>}
                  </span>
                  <span className="mt-0.5 block text-[13px] text-zinc-400">
                    <span className="tabular-nums">{requestRef(r.id)}</span>
                    {r.company && (
                      <>
                        {' · '}
                        <bdi>{r.company}</bdi>
                      </>
                    )}
                  </span>
                  <span className="block text-[13px] text-zinc-400 md:hidden">
                    <bdi>{about}</bdi>
                    <span className="sm:hidden">
                      {about && ' · '}
                      {formatRelative(r.created_at)}
                    </span>
                  </span>
                  {followUp?.overdue && <span className="block text-[13px] text-rose-300 md:hidden">Follow-up overdue</span>}
                </td>
                <td className={area === 'printing' ? 'hidden md:table-cell' : 'hidden whitespace-nowrap md:table-cell'}>
                  <bdi>{about}</bdi>
                </td>
                <td>
                  <StatusBadge options={REQUEST_STATUSES} value={r.status} />
                </td>
                <td className="hidden whitespace-nowrap xl:table-cell">{labelOf(REQUEST_SOURCES, r.source)}</td>
                <td className="num hidden whitespace-nowrap lg:table-cell">
                  {r.estimated_value !== null && formatMoney(toCents(r.estimated_value), r.currency, { compact: true })}
                </td>
                <td className="hidden whitespace-nowrap md:table-cell">
                  {followUp && (
                    <span title={followUp.title} className={followUp.overdue ? 'text-rose-300' : undefined}>
                      {followUp.text}
                    </span>
                  )}
                </td>
                <td className="hidden whitespace-nowrap sm:table-cell">
                  <time dateTime={r.created_at.toISOString()} title={formatDateTime(r.created_at)}>
                    {formatRelative(r.created_at)}
                  </time>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </TableScroll>
  );
}
