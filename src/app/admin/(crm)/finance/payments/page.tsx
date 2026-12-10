import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { Download } from 'lucide-react';
import { ListSearch } from '@/components/admin/clients/ListSearch';
import { DateRange } from '@/components/admin/finance/DateRange';
import { DeletePayment } from '@/components/admin/finance/DeletePayment';
import { FilterTotals } from '@/components/admin/finance/FilterTotals';
import { Select } from '@/components/admin/form';
import { EmptyState, PageHeader, Pagination, Panel, TableScroll, withQuery } from '@/components/admin/ui';
import { MONEY_AREAS } from '@/lib/crm/areas';
import { CURRENCIES, PAYMENT_METHODS, labelOf } from '@/lib/crm/constants';
import { formatDate } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { listPayments, paymentFilter, paymentTotals } from '@/server/payments';

export const metadata: Metadata = { title: 'Payments' };

const PATH = '/admin/finance/payments';
const PAGE_SIZE = 50;

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission('finance');
  const params = await searchParams;
  const filter = paymentFilter(params);
  const query = {
    q: filter.q,
    area: filter.area ?? '',
    method: filter.method ?? '',
    currency: filter.currency ?? '',
    from: filter.from ?? '',
    to: filter.to ?? '',
  };
  const narrowed = Object.values(query).some(Boolean);

  const { count, totals } = await paymentTotals(filter);
  const page = Math.min(parseId(params.page) ?? 1, Math.max(1, Math.ceil(count / PAGE_SIZE)));
  const payments = count ? await listPayments(filter, { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }) : [];

  return (
    <>
      <PageHeader
        title="Payments"
        description="Money received. To correct a payment, delete it and record it again."
        actions={
          <>
            {count > 0 && (
              // A plain link: next/link would fetch the file ahead of time.
              <a href={withQuery(`${PATH}/export`, query)} className="crm-btn-secondary">
                <Download aria-hidden className="h-4 w-4" />
                Export CSV
              </a>
            )}
            <Link href={`${PATH}/new`} className="crm-btn-primary">
              Record payment
            </Link>
          </>
        }
      />

      <div className="mb-4">
        <ListSearch
          path={PATH}
          q={filter.q}
          placeholder="Search client, invoice or reference"
          filters={Object.values(query).join('|')}
          clearHref={narrowed && PATH}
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
            name="method"
            aria-label="Method"
            options={PAYMENT_METHODS}
            placeholder="All methods"
            defaultValue={query.method}
            className="w-40"
          />
          <Select
            name="currency"
            aria-label="Currency"
            options={CURRENCIES.map((c) => ({ value: c, label: c }))}
            placeholder="All currencies"
            defaultValue={query.currency}
            className="w-40"
          />
          <DateRange from={query.from} to={query.to} />
        </ListSearch>
      </div>

      <Panel flush>
        {payments.length > 0 ? (
          <>
            <FilterTotals count={count} one="payment" many="payments" totals={totals} />
            <TableScroll label="Payments">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th scope="col">Client</th>
                    <th scope="col" className="hidden md:table-cell">
                      Invoice
                    </th>
                    <th scope="col" className="hidden xl:table-cell">
                      Project
                    </th>
                    <th scope="col" className="hidden sm:table-cell">
                      Received
                    </th>
                    <th scope="col" className="hidden lg:table-cell">
                      Method
                    </th>
                    <th scope="col" className="num">
                      Amount
                    </th>
                    <th scope="col">
                      <span className="sr-only">Delete</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => {
                    const amount = formatMoney(toCents(payment.amount), payment.currency);
                    const invoice = payment.invoice_id ? (
                      <Link href={`/admin/finance/invoices/${payment.invoice_id}`} className="crm-link whitespace-nowrap">
                        {payment.invoice_number}
                      </Link>
                    ) : (
                      <span className="text-zinc-400">No invoice</span>
                    );
                    return (
                      <tr key={payment.id}>
                        <td>
                          <Link
                            href={`/admin/clients/${payment.client_id}`}
                            dir="auto"
                            className="block break-words font-medium text-white underline-offset-4 hover:underline"
                          >
                            {payment.client_name}
                          </Link>
                          <span className="mt-0.5 block text-[13px] text-zinc-400 sm:hidden">{formatDate(payment.paid_on)}</span>
                          <span className="mt-0.5 block text-[13px] md:hidden">{invoice}</span>
                        </td>
                        <td className="hidden md:table-cell">{invoice}</td>
                        <td className="hidden xl:table-cell">
                          {payment.project_id && (
                            <Link
                              href={`/admin/projects/${payment.project_id}`}
                              dir="auto"
                              className="block break-words underline-offset-4 hover:text-white hover:underline"
                            >
                              {payment.project_name}
                            </Link>
                          )}
                        </td>
                        <td className="hidden whitespace-nowrap sm:table-cell">{formatDate(payment.paid_on)}</td>
                        <td className="hidden lg:table-cell">
                          {labelOf(PAYMENT_METHODS, payment.method)}
                          {payment.reference && (
                            <span dir="auto" className="mt-0.5 block break-words text-[13px] text-zinc-400">
                              {payment.reference}
                            </span>
                          )}
                          {payment.notes && (
                            <span dir="auto" className="mt-0.5 line-clamp-2 break-words text-[13px] text-zinc-400">
                              {payment.notes}
                            </span>
                          )}
                        </td>
                        <td className="num whitespace-nowrap">{amount}</td>
                        <td className="w-px !ps-0">
                          <DeletePayment id={payment.id} amount={amount} date={formatDate(payment.paid_on)} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableScroll>
            <Pagination page={page} pageSize={PAGE_SIZE} total={count} path={PATH} query={query} />
          </>
        ) : narrowed ? (
          <EmptyState
            title="No payments match"
            action={
              <Link href={PATH} className="crm-btn-secondary">
                Show all payments
              </Link>
            }
          >
            Try other words, other dates or fewer filters.
          </EmptyState>
        ) : (
          <EmptyState
            title="No payments yet"
            action={
              <Link href="/admin/finance/invoices" className="crm-btn-secondary">
                Open invoices
              </Link>
            }
          >
            Open an invoice to record what was paid on it, or use the Record payment button for a deposit.
          </EmptyState>
        )}
      </Panel>
    </>
  );
}
