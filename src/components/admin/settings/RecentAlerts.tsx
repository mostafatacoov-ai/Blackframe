import Link from '@/components/admin/Link';
import { requestRef } from '@/lib/crm/constants';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';
import type { RecentAlert } from '@/server/dashboard';
import { Badge, EmptyState, Panel, TableScroll } from '../ui';
import { ALERT_STATUSES } from './alert-text';

/** The latest alerts of one channel, with the reason when one could not be sent. */
export function RecentAlerts({ alerts }: { alerts: RecentAlert[] }) {
  return (
    <Panel title="Last 10 alerts" flush>
      {alerts.length ? (
        <TableScroll label="Last 10 alerts">
          <table className="crm-table">
            <thead>
              <tr>
                <th scope="col">Request</th>
                <th scope="col">Status</th>
                <th scope="col" className="hidden sm:table-cell">
                  When
                </th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => {
                const status = ALERT_STATUSES[alert.status];
                const when = alert.sent_at ?? alert.created_at;
                return (
                  <tr key={alert.id}>
                    <td className="min-w-[12rem]">
                      <Link href={`/admin/requests/${alert.request_id}`} className="font-medium text-white underline-offset-4 hover:underline">
                        {requestRef(alert.request_id)} <bdi>{alert.name}</bdi>
                      </Link>
                      {alert.last_error && (
                        <span dir="auto" className="mt-0.5 block break-words text-[13px] text-zinc-400">
                          {alert.last_error}
                        </span>
                      )}
                      <span className="block text-[13px] text-zinc-400 sm:hidden">{formatRelative(when)}</span>
                    </td>
                    <td>
                      <Badge tone={status.tone} dot>
                        {status.label}
                      </Badge>
                    </td>
                    <td className="hidden whitespace-nowrap sm:table-cell">
                      <time dateTime={when.toISOString()} title={formatDateTime(when)}>
                        {formatRelative(when)}
                      </time>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScroll>
      ) : (
        <EmptyState title="No alerts yet">Each request from the website adds one here, with the reason if it could not be sent.</EmptyState>
      )}
    </Panel>
  );
}
