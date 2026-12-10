import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { Download } from 'lucide-react';
import { ListSearch } from '@/components/admin/clients/ListSearch';
import { DateRange } from '@/components/admin/finance/DateRange';
import { FilterTotals } from '@/components/admin/finance/FilterTotals';
import { Combobox, Select } from '@/components/admin/form';
import { EmptyState, PageHeader, Pagination, Panel, TableScroll, withQuery } from '@/components/admin/ui';
import { MONEY_AREAS } from '@/lib/crm/areas';
import { CURRENCIES, EXPENSE_CATEGORIES, PAYMENT_METHODS, labelOf } from '@/lib/crm/constants';
import { formatDate } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { requirePermission } from '@/server/auth/session';
import { expenseFilter, expenseTotals, listExpenses } from '@/server/expenses';
import { parseId } from '@/server/form';
import { projectChoices } from '@/server/lookups';

export const metadata: Metadata = { title: 'Expenses' };

const PATH = '/admin/finance/expenses';
const PAGE_SIZE = 50;

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission('finance');
  const params = await searchParams;
  const filter = expenseFilter(params);
  const query = {
    q: filter.q,
    area: filter.area ?? '',
    category: filter.category ?? '',
    currency: filter.currency ?? '',
    project: filter.projectId ? String(filter.projectId) : '',
    from: filter.from ?? '',
    to: filter.to ?? '',
  };
  const narrowed = Object.values(query).some(Boolean);

  const [{ count, totals }, projects] = await Promise.all([expenseTotals(filter), projectChoices()]);
  const page = Math.min(parseId(params.page) ?? 1, Math.max(1, Math.ceil(count / PAGE_SIZE)));
  const expenses = count ? await listExpenses(filter, { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }) : [];

  return (
    <>
      <PageHeader
        title="Expenses"
        actions={
          <>
            {count > 0 && (
              // A plain link: next/link would fetch the file ahead of time.
              <a href={withQuery(`${PATH}/export`, query)} className="crm-btn-secondary">
                <Download aria-hidden className="h-4 w-4" />
                Export CSV
              </a>
            )}
            <Link href={withQuery(`${PATH}/new`, { project: query.project })} className="crm-btn-primary">
              Add expense
            </Link>
          </>
        }
      />

      <div className="mb-4">
        <ListSearch
          path={PATH}
          q={filter.q}
          placeholder="Search description, vendor or project"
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
            name="category"
            aria-label="Category"
            options={EXPENSE_CATEGORIES}
            placeholder="All categories"
            defaultValue={query.category}
            className="w-52"
          />
          <Select
            name="currency"
            aria-label="Currency"
            options={CURRENCIES.map((c) => ({ value: c, label: c }))}
            placeholder="All currencies"
            defaultValue={query.currency}
            className="w-40"
          />
          <div className="w-56">
            <Combobox name="project" options={projects} defaultValue={query.project} placeholder="All projects" />
          </div>
          <DateRange from={query.from} to={query.to} />
        </ListSearch>
      </div>

      <Panel flush>
        {expenses.length > 0 ? (
          <>
            <FilterTotals count={count} one="expense" many="expenses" totals={totals} />
            <TableScroll label="Expenses">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th scope="col">Expense</th>
                    <th scope="col" className="hidden md:table-cell">
                      Category
                    </th>
                    <th scope="col" className="hidden xl:table-cell">
                      Project
                    </th>
                    <th scope="col" className="hidden sm:table-cell">
                      Paid on
                    </th>
                    <th scope="col" className="hidden lg:table-cell">
                      Method
                    </th>
                    <th scope="col" className="num">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense) => (
                    <tr key={expense.id}>
                      <td>
                        <Link
                          href={`${PATH}/${expense.id}/edit`}
                          dir="auto"
                          className="block break-words font-medium text-white underline-offset-4 hover:underline"
                        >
                          {expense.description}
                        </Link>
                        {expense.vendor && (
                          <span dir="auto" className="mt-0.5 block break-words text-[13px] text-zinc-400">
                            {expense.vendor}
                          </span>
                        )}
                        <span className="mt-0.5 block text-[13px] text-zinc-400 sm:hidden">{formatDate(expense.spent_on)}</span>
                      </td>
                      <td className="hidden md:table-cell">{labelOf(EXPENSE_CATEGORIES, expense.category)}</td>
                      <td className="hidden xl:table-cell">
                        {expense.project_id && (
                          <Link
                            href={`/admin/projects/${expense.project_id}`}
                            dir="auto"
                            className="block break-words underline-offset-4 hover:text-white hover:underline"
                          >
                            {expense.project_name}
                          </Link>
                        )}
                      </td>
                      <td className="hidden whitespace-nowrap sm:table-cell">{formatDate(expense.spent_on)}</td>
                      <td className="hidden lg:table-cell">{labelOf(PAYMENT_METHODS, expense.method)}</td>
                      <td className="num whitespace-nowrap">{formatMoney(toCents(expense.amount), expense.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
            <Pagination page={page} pageSize={PAGE_SIZE} total={count} path={PATH} query={query} />
          </>
        ) : narrowed ? (
          <EmptyState
            title="No expenses match"
            action={
              <Link href={PATH} className="crm-btn-secondary">
                Show all expenses
              </Link>
            }
          >
            Try other words, other dates or fewer filters.
          </EmptyState>
        ) : (
          <EmptyState
            title="No expenses yet"
            action={
              <Link href={`${PATH}/new`} className="crm-btn-secondary">
                Add the first one
              </Link>
            }
          >
            Hosting, resin, software, freelancers: what you add here is taken off what you received.
          </EmptyState>
        )}
      </Panel>
    </>
  );
}
