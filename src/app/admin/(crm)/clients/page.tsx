import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { Download } from 'lucide-react';
import { ListSearch } from '@/components/admin/clients/ListSearch';
import {
  EmptyState,
  FilterTabs,
  MoneyList,
  PageHeader,
  Pagination,
  Panel,
  StatusBadge,
  TableScroll,
  withQuery,
} from '@/components/admin/ui';
import { CLIENT_STATUSES } from '@/lib/crm/constants';
import { formatDate, today } from '@/lib/crm/dates';
import { hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { clientCounts, clientFilter, listClients, outstandingByClient } from '@/server/clients';
import { parseId } from '@/server/form';

export const metadata: Metadata = { title: 'Clients' };

const PATH = '/admin/clients';
const PAGE_SIZE = 50;

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission('clients');
  const isOwner = hasPermission(user, 'finance');
  const params = await searchParams;
  const filter = clientFilter(params);
  const { q, status } = filter;

  const counts = await clientCounts(q);
  const total = status ? counts.byStatus[status] : counts.all;
  const page = Math.min(parseId(params.page) ?? 1, Math.max(1, Math.ceil(total / PAGE_SIZE)));
  const clients = total ? await listClients(filter, { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }) : [];
  const outstanding = isOwner ? await outstandingByClient(clients.map((c) => c.id)) : null;

  return (
    <>
      <PageHeader
        title="Clients"
        actions={
          <>
            {total > 0 && (
              // A plain link: next/link would fetch the file ahead of time.
              <a href={withQuery(`${PATH}/export`, { q, status })} className="crm-btn-secondary">
                <Download aria-hidden className="h-4 w-4" />
                Export CSV
              </a>
            )}
            <Link href="/admin/clients/new" className="crm-btn-primary">
              New client
            </Link>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          label="Client status"
          items={[
            { label: 'All', href: withQuery(PATH, { q }), active: !status, count: counts.all },
            ...CLIENT_STATUSES.map((s) => ({
              label: s.label,
              href: withQuery(PATH, { q, status: s.value }),
              active: status === s.value,
              count: counts.byStatus[s.value],
            })),
          ]}
        />
        <ListSearch
          path={PATH}
          q={q}
          placeholder="Search name, phone, email or city"
          keep={{ status: status ?? '' }}
          clearHref={q && withQuery(PATH, { status })}
        />
      </div>

      <Panel flush>
        {clients.length === 0 ? (
          q || status ? (
            <EmptyState
              title="No clients match"
              action={
                <Link href={PATH} className="crm-btn-secondary">
                  Show all clients
                </Link>
              }
            >
              {q ? 'Try part of a name, or the last digits of a phone number.' : 'No client has this status.'}
            </EmptyState>
          ) : (
            <EmptyState
              title="No clients yet"
              action={
                <Link href="/admin/web/requests" className="crm-btn-secondary">
                  Open requests
                </Link>
              }
            >
              Add one with the New client button, or turn a won request into a client.
            </EmptyState>
          )
        ) : (
          <>
            <TableScroll label="Clients">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th scope="col">Client</th>
                    <th scope="col" className="hidden md:table-cell">
                      Contact
                    </th>
                    <th scope="col" className="hidden sm:table-cell">
                      Status
                    </th>
                    <th scope="col" className="num hidden md:table-cell">
                      Open projects
                    </th>
                    {outstanding && (
                      <th scope="col" className="num">
                        Outstanding
                      </th>
                    )}
                    <th scope="col" className="hidden lg:table-cell">
                      Added
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
                    <tr key={client.id}>
                      <td className="min-w-[9rem]">
                        <Link
                          href={`/admin/clients/${client.id}`}
                          dir="auto"
                          className="block break-words text-start font-medium text-white underline-offset-4 hover:underline"
                        >
                          {client.name}
                        </Link>
                        {client.company && (
                          <span dir="auto" className="mt-0.5 block break-words text-start text-[13px] text-zinc-400">
                            {client.company}
                          </span>
                        )}
                        <span className="mt-1.5 block sm:hidden">
                          <StatusBadge options={CLIENT_STATUSES} value={client.status} />
                        </span>
                      </td>
                      <td className="hidden md:table-cell">
                        {client.phone && (
                          <span dir="ltr" className="block whitespace-nowrap tabular-nums">
                            {client.phone}
                          </span>
                        )}
                        {client.email && (
                          <span dir="ltr" className="block break-all text-[13px] text-zinc-400">
                            {client.email}
                          </span>
                        )}
                      </td>
                      <td className="hidden sm:table-cell">
                        <StatusBadge options={CLIENT_STATUSES} value={client.status} />
                      </td>
                      <td className="num hidden md:table-cell">{client.open_projects}</td>
                      {outstanding && (
                        <td className="num">
                          <MoneyList totals={outstanding.get(client.id) ?? {}} />
                        </td>
                      )}
                      <td className="hidden whitespace-nowrap lg:table-cell">{formatDate(today(client.created_at))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} path={PATH} query={{ q, status }} />
          </>
        )}
      </Panel>
    </>
  );
}
