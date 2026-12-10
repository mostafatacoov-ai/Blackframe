import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { Download } from 'lucide-react';
import { ListSearch } from '@/components/admin/clients/ListSearch';
import { Select } from '@/components/admin/form';
import { EmptyState, FilterTabs, PageHeader, Pagination, Panel, StatusBadge, TableScroll, withQuery } from '@/components/admin/ui';
import { MONEY_AREAS } from '@/lib/crm/areas';
import { CURRENCIES, INVOICE_STATUSES } from '@/lib/crm/constants';
import { formatDate } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { balanceOf, invoiceCounts, invoiceFilter, listInvoices } from '@/server/invoices';

export const metadata: Metadata = { title: 'Invoices' };

const PATH = '/admin/finance/invoices';
const PAGE_SIZE = 50;

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission('finance');
  const params = await searchParams;
  const filter = invoiceFilter(params);
  const query = { status: filter.status ?? '', q: filter.q, area: filter.area ?? '', currency: filter.currency ?? '' };
  const narrowed = Boolean(filter.q || filter.area || filter.currency);

  const counts = await invoiceCounts(filter);
  const total = filter.status ? counts.byStatus[filter.status] : counts.all;
  const page = Math.min(parseId(params.page) ?? 1, Math.max(1, Math.ceil(total / PAGE_SIZE)));
  const invoices = total ? await listInvoices(filter, { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }) : [];

  return (
    <>
      <PageHeader
        title="Invoices"
        actions={
          <>
            {total > 0 && (
              // A plain link: next/link would fetch the file ahead of time.
              <a href={withQuery(`${PATH}/export`, query)} className="crm-btn-secondary">
                <Download aria-hidden className="h-4 w-4" />
                Export CSV
              </a>
            )}
            <Link href={`${PATH}/new`} className="crm-btn-primary">
              New invoice
            </Link>
          </>
        }
      />

      <div className="mb-4 space-y-3">
        <FilterTabs
          label="Invoice status"
          items={[
            { label: 'All', href: withQuery(PATH, { ...query, status: '' }), active: !filter.status, count: counts.all },
            ...INVOICE_STATUSES.map((s) => ({
              label: s.label,
              href: withQuery(PATH, { ...query, status: s.value }),
              active: filter.status === s.value,
              count: counts.byStatus[s.value],
            })),
          ]}
        />
        <ListSearch
          path={PATH}
          q={filter.q}
          placeholder="Search number or client"
          keep={{ status: query.status }}
          filters={`${query.area}|${query.currency}`}
          clearHref={narrowed && withQuery(PATH, { status: query.status })}
        >
          <Select
            name="area"
            aria-label="Service"
            options={MONEY_AREAS}
            placeholder="All services"
            defaultValue={query.area}
            className="w-44"
          />
          <Select
            name="currency"
            aria-label="Currency"
            options={CURRENCIES.map((c) => ({ value: c, label: c }))}
            placeholder="All currencies"
            defaultValue={query.currency}
            className="w-40"
          />
        </ListSearch>
      </div>

      <Panel flush>
        {invoices.length > 0 ? (
          <>
            <TableScroll label="Invoices">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th scope="col">Invoice</th>
                    <th scope="col" className="hidden md:table-cell">
                      Client
                    </th>
                    <th scope="col" className="hidden xl:table-cell">
                      Project
                    </th>
                    <th scope="col" className="hidden lg:table-cell">
                      Issued
                    </th>
                    <th scope="col" className="hidden md:table-cell">
                      Due
                    </th>
                    <th scope="col" className="num">
                      Total
                    </th>
                    <th scope="col" className="num hidden sm:table-cell">
                      Balance
                    </th>
                    <th scope="col" className="hidden sm:table-cell">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => {
                    const balance = balanceOf(invoice);
                    return (
                      <tr key={invoice.id}>
                        <td>
                          <Link
                            href={`${PATH}/${invoice.id}`}
                            className="whitespace-nowrap font-medium text-white underline-offset-4 hover:underline"
                          >
                            {invoice.number}
                          </Link>
                          <span dir="auto" className="mt-0.5 block break-words text-[13px] text-zinc-400 md:hidden">
                            {invoice.client_name}
                          </span>
                          <span className="mt-1.5 block sm:hidden">
                            <StatusBadge options={INVOICE_STATUSES} value={invoice.status} />
                          </span>
                        </td>
                        <td className="hidden md:table-cell">
                          <span dir="auto" className="block break-words">
                            {invoice.client_name}
                          </span>
                          {invoice.client_company && (
                            <span dir="auto" className="mt-0.5 block break-words text-[13px] text-zinc-400">
                              {invoice.client_company}
                            </span>
                          )}
                        </td>
                        <td className="hidden xl:table-cell">
                          <span dir="auto" className="block break-words">
                            {invoice.project_name}
                          </span>
                        </td>
                        <td className="hidden whitespace-nowrap lg:table-cell">{formatDate(invoice.issue_date)}</td>
                        <td className="hidden whitespace-nowrap md:table-cell">{formatDate(invoice.due_date)}</td>
                        <td className="num whitespace-nowrap">{formatMoney(toCents(invoice.total), invoice.currency)}</td>
                        <td className="num hidden whitespace-nowrap sm:table-cell">
                          {balance === null ? <span className="text-zinc-400">–</span> : formatMoney(balance, invoice.currency)}
                        </td>
                        <td className="hidden sm:table-cell">
                          <StatusBadge options={INVOICE_STATUSES} value={invoice.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableScroll>
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} path={PATH} query={query} />
          </>
        ) : narrowed || filter.status ? (
          <EmptyState
            title="No invoices match"
            action={
              <Link href={PATH} className="crm-btn-secondary">
                Show all invoices
              </Link>
            }
          >
            {counts.all > 0 ? 'There are matches under another status.' : 'Try part of the number or of the client’s name.'}
          </EmptyState>
        ) : (
          <EmptyState
            title="No invoices yet"
            action={
              <Link href="/admin/clients" className="crm-btn-secondary">
                Open clients
              </Link>
            }
          >
            Start one with the New invoice button, or from the page of a client or project.
          </EmptyState>
        )}
      </Panel>
    </>
  );
}
