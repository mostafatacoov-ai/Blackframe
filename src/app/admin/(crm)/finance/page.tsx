import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { FlowChart } from '@/components/admin/finance/FlowChart';
import { RankedBars } from '@/components/admin/finance/RankedBars';
import { EmptyState, FilterTabs, PageHeader, Panel, Stat, StatusBadge, TableScroll, withQuery } from '@/components/admin/ui';
import { MONEY_AREAS } from '@/lib/crm/areas';
import { CURRENCIES, EXPENSE_CATEGORIES, INVOICE_STATUSES, labelOf, type Currency } from '@/lib/crm/constants';
import { addDays, daysBetween, formatDate, today } from '@/lib/crm/dates';
import { formatMoney, toCents, type Cents } from '@/lib/crm/money';
import { requirePermission } from '@/server/auth/session';
import { cashFlow, financeSummary } from '@/server/finance';
import {
  DEFAULT_PERIOD,
  PERIODS,
  chartRange,
  expensesByCategory,
  flowByArea,
  monthlyFlow,
  periodParam,
  periodRange,
  topClients,
  unpaidInvoices,
  type Period,
} from '@/server/finance-reports';
import { getBusinessSettings } from '@/server/settings';

export const metadata: Metadata = { title: 'Finance' };

const PATH = '/admin/finance';
const TOP_CLIENTS = 8;
const UNPAID_LIMIT = 50;

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' });

export default async function FinancePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission('finance');
  const params = await searchParams;
  const period = periodParam(params.period);
  const day = today();
  const range = periodRange(period, day);

  const [business, summary, flow] = await Promise.all([getBusinessSettings(), financeSummary(), cashFlow(range.from, range.to)]);

  const inUse = CURRENCIES.filter((c) => c in summary.received || c in summary.expenses || c in summary.invoiced);
  const fallback: Currency = inUse.includes(business.currency) ? business.currency : (inUse[0] ?? business.currency);
  const currency = inUse.find((c) => c === params.currency) ?? fallback;
  const others = inUse.filter((c) => c !== currency);

  const [months, services, categories, clients, unpaid] = await Promise.all([
    monthlyFlow(chartRange(range), currency),
    flowByArea(range, currency),
    expensesByCategory(range, currency),
    topClients(range, currency, TOP_CLIENTS),
    unpaidInvoices(currency, UNPAID_LIMIT + 1),
  ]);

  const received = flow.income[currency] ?? 0;
  const spent = flow.expenses[currency] ?? 0;
  const otherClients = received - clients.reduce((sum, c) => sum + c.total, 0);

  // Both days included, as the lists behind the links expect them.
  const dates = { from: range.from, to: addDays(range.to, -1) };
  const until = dates.to < day ? dates.to : day;

  const link = (next: { period?: Period; currency?: Currency }) => {
    const target = { period, currency, ...next };
    return withQuery(PATH, {
      period: target.period === DEFAULT_PERIOD ? null : target.period,
      currency: target.currency === fallback ? null : target.currency,
    });
  };
  // With a normal space, so that a long amount can wrap after the currency in a narrow tile.
  const figure = (cents: Cents) => (
    <span className="text-xl sm:text-2xl">{formatMoney(cents, currency, { compact: true }).replace('\u00A0', ' ')}</span>
  );

  return (
    <>
      <PageHeader
        title="Finance"
        actions={
          <>
            <Link href="/admin/finance/expenses/new" className="crm-btn-secondary">
              Add expense
            </Link>
            <Link href="/admin/finance/payments/new" className="crm-btn-secondary">
              Record payment
            </Link>
            <Link href="/admin/finance/invoices/new" className="crm-btn-primary">
              New invoice
            </Link>
          </>
        }
      />

      <div className="mb-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <FilterTabs
            label="Period"
            items={PERIODS.map((p) => ({ label: p.label, href: link({ period: p.value }), active: p.value === period }))}
          />
          {inUse.length > 1 && (
            <FilterTabs label="Currency" items={inUse.map((c) => ({ label: c, href: link({ currency: c }), active: c === currency }))} />
          )}
        </div>
        <p className="px-3 text-[13px] text-zinc-400">
          {formatDate(range.from)} to {formatDate(until)}.
          {others.length > 0 && (
            <>
              {' '}
              This page shows {currency} only. You also have money in {listFormat.format(others)}: currencies are never added together.
            </>
          )}
        </p>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
          <Stat
            label="Received"
            value={figure(received)}
            hint="In this period"
            href={withQuery('/admin/finance/payments', { currency, ...dates })}
          />
          <Stat
            label="Expenses"
            value={figure(spent)}
            hint="In this period"
            href={withQuery('/admin/finance/expenses', { currency, ...dates })}
          />
          <div className="col-span-2 grid lg:col-span-1">
            <Stat label="Net" value={figure(received - spent)} hint="Received less expenses" />
          </div>
          <Stat label="Outstanding" value={figure(summary.outstanding[currency] ?? 0)} hint="As of today" href="#unpaid" />
          <Stat
            label="Overdue"
            value={figure(summary.overdue[currency] ?? 0)}
            hint="As of today"
            tone={summary.overdue[currency] ? 'danger' : undefined}
            href={withQuery('/admin/finance/invoices', { status: 'overdue', currency })}
          />
        </div>

        <FlowChart months={months} currency={currency} />

        <Panel title="By service" description="In this period. Payments and expenses count for the service of their project." flush>
          <TableScroll label="By service">
            <table className="crm-table">
              <thead>
                <tr>
                  <th scope="col">Service</th>
                  <th scope="col" className="num hidden sm:table-cell">
                    Received
                  </th>
                  <th scope="col" className="num hidden sm:table-cell">
                    Expenses
                  </th>
                  <th scope="col" className="num">
                    Net
                  </th>
                </tr>
              </thead>
              <tbody>
                {services
                  .filter((s) => s.area !== 'none' || s.received || s.expenses)
                  .map((s) => {
                    const amount = (list: 'payments' | 'expenses', cents: Cents) => (
                      <Link
                        href={withQuery(`/admin/finance/${list}`, { area: s.area, currency, ...dates })}
                        className="whitespace-nowrap underline-offset-4 hover:text-white hover:underline"
                      >
                        {formatMoney(cents, currency, { compact: true })}
                      </Link>
                    );
                    return (
                      <tr key={s.area}>
                        <td>
                          <span className="font-medium text-white">{labelOf(MONEY_AREAS, s.area)}</span>
                          {/* A phone has no room for these columns. */}
                          <span className="mt-1 block text-[13px] text-zinc-400 sm:hidden">Received {amount('payments', s.received)}</span>
                          <span className="block text-[13px] text-zinc-400 sm:hidden">Expenses {amount('expenses', s.expenses)}</span>
                        </td>
                        <td className="num hidden sm:table-cell">{amount('payments', s.received)}</td>
                        <td className="num hidden sm:table-cell">{amount('expenses', s.expenses)}</td>
                        <td className="num whitespace-nowrap font-medium text-white">
                          {formatMoney(s.received - s.expenses, currency, { compact: true })}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </TableScroll>
        </Panel>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          <Panel title="Expenses by category" description="In this period">
            {categories.length ? (
              <RankedBars
                currency={currency}
                color="var(--crm-series-2)"
                items={categories.map((c) => ({
                  label: labelOf(EXPENSE_CATEGORIES, c.category),
                  total: c.total,
                  href: withQuery('/admin/finance/expenses', { category: c.category, currency, ...dates }),
                }))}
              />
            ) : (
              <p className="text-sm text-zinc-400">No expenses in this period.</p>
            )}
          </Panel>
          <Panel title="Top clients by money received" description="In this period">
            {clients.length ? (
              <>
                <RankedBars
                  currency={currency}
                  color="var(--crm-series-1)"
                  items={clients.map((c) => ({ label: c.name, total: c.total, href: `/admin/clients/${c.id}` }))}
                />
                {otherClients > 0 && (
                  <p className="mt-4 flex justify-between gap-4 border-t border-[color:var(--crm-line)] pt-3 text-sm text-zinc-400">
                    <span>All other clients</span>
                    <span className="tabular-nums">{formatMoney(otherClients, currency)}</span>
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-zinc-400">No money was received in this period.</p>
            )}
          </Panel>
        </div>

        <div id="unpaid" className="scroll-mt-20">
          <Panel title="Unpaid invoices" description={`As of today, the oldest due date first. ${currency} only.`} flush>
            {unpaid.length ? (
              <>
                <TableScroll label="Unpaid invoices">
                  <table className="crm-table">
                    <thead>
                      <tr>
                        <th scope="col">Invoice</th>
                        <th scope="col" className="hidden sm:table-cell">
                          Status
                        </th>
                        <th scope="col" className="hidden sm:table-cell">
                          Due
                        </th>
                        <th scope="col" className="num hidden md:table-cell">
                          Total
                        </th>
                        <th scope="col" className="num">
                          Balance
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {unpaid.slice(0, UNPAID_LIMIT).map((invoice) => (
                        <tr key={invoice.id}>
                          <td>
                            <Link
                              href={`/admin/finance/invoices/${invoice.id}`}
                              className="whitespace-nowrap font-medium text-white underline-offset-4 hover:underline"
                            >
                              {invoice.number}
                            </Link>
                            <span dir="auto" className="mt-0.5 block break-words text-[13px] text-zinc-400">
                              {invoice.client_name}
                            </span>
                            <span className="mt-1 block text-[13px] sm:hidden">
                              <Due date={invoice.due_date} today={day} />
                            </span>
                          </td>
                          <td className="hidden sm:table-cell">
                            <StatusBadge options={INVOICE_STATUSES} value={invoice.status} />
                          </td>
                          <td className="hidden sm:table-cell">
                            <Due date={invoice.due_date} today={day} />
                          </td>
                          <td className="num hidden whitespace-nowrap md:table-cell">{formatMoney(toCents(invoice.total), currency)}</td>
                          <td className="num whitespace-nowrap">
                            {formatMoney(toCents(invoice.total) - toCents(invoice.paid), currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TableScroll>
                {unpaid.length > UNPAID_LIMIT && (
                  <p className="border-t border-[color:var(--crm-line)] px-4 py-3 text-[13px] text-zinc-400">
                    These are the first {UNPAID_LIMIT}.{' '}
                    <Link href={withQuery('/admin/finance/invoices', { currency })} className="crm-link">
                      See all invoices
                    </Link>
                  </p>
                )}
              </>
            ) : (
              <EmptyState
                title="Nothing to collect"
                action={
                  <Link href="/admin/finance/invoices" className="crm-btn-secondary">
                    Open invoices
                  </Link>
                }
              >
                A {currency} invoice shows up here from the day you mark it as sent until it is paid.
              </EmptyState>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}

function Due({ date, today: day }: { date: string | null; today: string }) {
  if (!date) return <span className="text-zinc-400">No due date</span>;
  const late = daysBetween(date, day);
  return (
    <>
      <span className="block whitespace-nowrap">{formatDate(date)}</span>
      {late > 0 && (
        <span className="mt-0.5 block whitespace-nowrap text-[13px] text-rose-300">
          {late} {late === 1 ? 'day' : 'days'} overdue
        </span>
      )}
      {late === 0 && <span className="mt-0.5 block text-[13px] text-zinc-400">Today</span>}
    </>
  );
}
