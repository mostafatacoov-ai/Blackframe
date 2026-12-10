import 'server-only';
import { cache } from 'react';
import { MONEY_AREAS, type MoneyArea } from '@/lib/crm/areas';
import {
  EXPENSE_CATEGORIES,
  isCurrency,
  isOneOf,
  type Currency,
  type ExpenseCategory,
  type PaymentMethod,
} from '@/lib/crm/constants';
import type { IsoDate } from '@/lib/crm/dates';
import { addTo, toCents, type MoneyByCurrency } from '@/lib/crm/money';
import { EXPENSE_AREA_SQL } from './areas';
import { db, like } from './db';
import { parseId } from './form';
import { dateParam } from './payments';

// Money spent. Owners only: every caller starts with requireOwner().

/** The fields of the expense form, as stored. */
export interface ExpenseValues {
  description: string;
  category: ExpenseCategory;
  vendor: string | null;
  /** DECIMAL string. */
  amount: string;
  currency: Currency;
  method: PaymentMethod;
  spent_on: IsoDate;
  project_id: number | null;
  notes: string | null;
}

const COLUMNS = [
  'description',
  'category',
  'vendor',
  'amount',
  'currency',
  'method',
  'spent_on',
  'project_id',
  'notes',
] as const satisfies readonly (keyof ExpenseValues)[];

export interface Expense extends ExpenseValues {
  id: number;
  project_name: string | null;
}

const SELECT_SQL = `SELECT e.id, ${COLUMNS.map((column) => `e.${column}`).join(', ')}, p.name AS project_name`;
const FROM_SQL = 'FROM expenses e LEFT JOIN projects p ON p.id = e.project_id';

export const getExpense = cache((id: number) => db.row<Expense>(`${SELECT_SQL} ${FROM_SQL} WHERE e.id = ?`, [id]));

/* ---------------------------------------------------------------- List */

export interface ExpenseFilter {
  q: string;
  area: MoneyArea | null;
  category: ExpenseCategory | null;
  currency: Currency | null;
  projectId: number | null;
  /** Both days included. */
  from: IsoDate | null;
  to: IsoDate | null;
}

/** From the query string of the list page and of its CSV export. */
export const expenseFilter = (params: Record<string, string | string[] | undefined>): ExpenseFilter => ({
  q: typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '',
  area: isOneOf(MONEY_AREAS, params.area) ? params.area : null,
  category: isOneOf(EXPENSE_CATEGORIES, params.category) ? params.category : null,
  currency: isCurrency(params.currency) ? params.currency : null,
  projectId: parseId(params.project),
  from: dateParam(params.from),
  to: dateParam(params.to),
});

function filterSql({ q, area, category, currency, projectId, from, to }: ExpenseFilter) {
  const where = ['1 = 1'];
  const params: (string | number)[] = [];
  const add = (sql: string, ...values: (string | number)[]) => {
    where.push(sql);
    params.push(...values);
  };
  if (q) {
    const columns = ['e.description', 'e.vendor', 'e.notes', 'p.name'];
    add(`(${columns.map((column) => `${column} LIKE ?`).join(' OR ')})`, ...columns.map(() => like(q)));
  }
  if (area) add(`${EXPENSE_AREA_SQL} = ?`, area);
  if (category) add('e.category = ?', category);
  if (currency) add('e.currency = ?', currency);
  if (projectId) add('e.project_id = ?', projectId);
  if (from) add('e.spent_on >= ?', from);
  if (to) add('e.spent_on <= ?', to);
  return { sql: where.join(' AND '), params };
}

/** How many expenses match, and what they come to in each currency. */
export async function expenseTotals(filter: ExpenseFilter): Promise<{ count: number; totals: MoneyByCurrency }> {
  const { sql, params } = filterSql(filter);
  const rows = await db.rows<{ currency: Currency; n: number; total: string }>(
    `SELECT e.currency, COUNT(*) AS n, SUM(e.amount) AS total ${FROM_SQL} WHERE ${sql} GROUP BY e.currency`,
    params
  );
  const totals: MoneyByCurrency = {};
  let count = 0;
  for (const row of rows) {
    addTo(totals, row.currency, toCents(row.total));
    count += row.n;
  }
  return { count, totals };
}

/** Latest first. Everything that matches when `page` is left out. */
export function listExpenses(filter: ExpenseFilter, page?: { limit: number; offset: number }): Promise<Expense[]> {
  const { sql, params } = filterSql(filter);
  return db.rows<Expense>(
    `${SELECT_SQL} ${FROM_SQL} WHERE ${sql}
     ORDER BY e.spent_on DESC, e.id DESC${page ? ' LIMIT ? OFFSET ?' : ''}`,
    [...params, ...(page ? [page.limit, page.offset] : [])]
  );
}

/* ---------------------------------------------------------------- Writing */

export async function insertExpense(values: ExpenseValues, userId: number): Promise<number> {
  const now = new Date();
  const { insertId } = await db.run(
    `INSERT INTO expenses (${COLUMNS.join(', ')}, created_by, created_at, updated_at)
     VALUES (${COLUMNS.map(() => '?').join(', ')}, ?, ?, ?)`,
    [...COLUMNS.map((column) => values[column]), userId, now, now]
  );
  return insertId;
}

export const updateExpense = (id: number, values: ExpenseValues) =>
  db.run(`UPDATE expenses SET ${COLUMNS.map((column) => `${column} = ?`).join(', ')} WHERE id = ?`, [
    ...COLUMNS.map((column) => values[column]),
    id,
  ]);

export const deleteExpense = (id: number) => db.run('DELETE FROM expenses WHERE id = ?', [id]);
