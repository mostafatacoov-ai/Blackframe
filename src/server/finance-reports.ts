import 'server-only';
import { MONEY_AREAS, type MoneyArea } from '@/lib/crm/areas';
import type { Currency, ExpenseCategory, InvoiceStatus } from '@/lib/crm/constants';
import { monthStart, today, type IsoDate } from '@/lib/crm/dates';
import { toCents, type Cents } from '@/lib/crm/money';
import { EXPENSE_AREA_SQL, MONEY_AREA_SQL } from './areas';
import { db } from './db';
import { INVOICES_SQL } from './finance';

// Figures for the finance overview. Owners only: every caller starts with requireOwner().
// Everything here is for one currency, because currencies are never added together.

export const PERIODS = [
  { value: 'this-month', label: 'This month' },
  { value: 'last-month', label: 'Last month' },
  { value: '3-months', label: 'Last 3 months' },
  { value: '6-months', label: 'Last 6 months' },
  { value: '12-months', label: 'Last 12 months' },
  { value: 'this-year', label: 'This year' },
] as const;
export type Period = (typeof PERIODS)[number]['value'];

/** The default period stays out of the address. */
export const DEFAULT_PERIOD: Period = 'this-month';

export const periodParam = (value: string | string[] | undefined): Period =>
  PERIODS.find((p) => p.value === value)?.value ?? DEFAULT_PERIOD;

/** Whole calendar months, the running month included. `to` is the day after the last one. */
export interface Range {
  from: IsoDate;
  to: IsoDate;
}

export function periodRange(period: Period, day: IsoDate = today()): Range {
  const end = monthStart(day, 1);
  switch (period) {
    case 'this-month':
      return { from: monthStart(day), to: end };
    case 'last-month':
      return { from: monthStart(day, -1), to: monthStart(day) };
    case '3-months':
      return { from: monthStart(day, -2), to: end };
    case '6-months':
      return { from: monthStart(day, -5), to: end };
    case '12-months':
      return { from: monthStart(day, -11), to: end };
    case 'this-year':
      return { from: `${day.slice(0, 4)}-01-01`, to: end };
  }
}

/** The months to chart. A single month says little on its own, so it comes with the five before it. */
export const chartRange = ({ from, to }: Range): Range =>
  monthStart(from, 1) >= to ? { from: monthStart(from, -5), to } : { from, to };

export interface MonthFlow {
  /** First day of the month. */
  month: IsoDate;
  received: Cents;
  expenses: Cents;
}

/** Money received and spent in every month of the range. Months without any are included, as zeros. */
export async function monthlyFlow({ from, to }: Range, currency: Currency): Promise<MonthFlow[]> {
  type Row = { ym: string; total: string };
  const [received, expenses] = await Promise.all([
    db.rows<Row>(
      `SELECT DATE_FORMAT(y.paid_on, '%Y-%m') AS ym, SUM(y.amount) AS total FROM payments y
       WHERE y.currency = ? AND y.paid_on >= ? AND y.paid_on < ? GROUP BY DATE_FORMAT(y.paid_on, '%Y-%m')`,
      [currency, from, to]
    ),
    db.rows<Row>(
      `SELECT DATE_FORMAT(e.spent_on, '%Y-%m') AS ym, SUM(e.amount) AS total FROM expenses e
       WHERE e.currency = ? AND e.spent_on >= ? AND e.spent_on < ? GROUP BY DATE_FORMAT(e.spent_on, '%Y-%m')`,
      [currency, from, to]
    ),
  ]);
  const byMonth = (rows: Row[]) => new Map(rows.map((r) => [`${r.ym}-01`, toCents(r.total)]));
  const receivedIn = byMonth(received);
  const spentIn = byMonth(expenses);

  const months: MonthFlow[] = [];
  for (let month = from; month < to; month = monthStart(month, 1)) {
    months.push({ month, received: receivedIn.get(month) ?? 0, expenses: spentIn.get(month) ?? 0 });
  }
  return months;
}

/** What web and app work, 3D printing and everything else brought in and cost. Together they are the figures at the top. */
export async function flowByArea(
  { from, to }: Range,
  currency: Currency
): Promise<{ area: MoneyArea; received: Cents; expenses: Cents }[]> {
  type Row = { area: MoneyArea; total: string };
  const [received, expenses] = await Promise.all([
    db.rows<Row>(
      `SELECT ${MONEY_AREA_SQL} AS area, SUM(y.amount) AS total FROM payments y LEFT JOIN projects p ON p.id = y.project_id
       WHERE y.currency = ? AND y.paid_on >= ? AND y.paid_on < ? GROUP BY ${MONEY_AREA_SQL}`,
      [currency, from, to]
    ),
    db.rows<Row>(
      `SELECT ${EXPENSE_AREA_SQL} AS area, SUM(e.amount) AS total FROM expenses e LEFT JOIN projects p ON p.id = e.project_id
       WHERE e.currency = ? AND e.spent_on >= ? AND e.spent_on < ? GROUP BY ${EXPENSE_AREA_SQL}`,
      [currency, from, to]
    ),
  ]);
  const totalOf = (rows: Row[], area: MoneyArea) => toCents(rows.find((r) => r.area === area)?.total ?? 0);
  return MONEY_AREAS.map(({ value: area }) => ({ area, received: totalOf(received, area), expenses: totalOf(expenses, area) }));
}

/** Largest first. */
export async function expensesByCategory(
  { from, to }: Range,
  currency: Currency
): Promise<{ category: ExpenseCategory; total: Cents }[]> {
  const rows = await db.rows<{ category: ExpenseCategory; total: string }>(
    `SELECT e.category, SUM(e.amount) AS total FROM expenses e
     WHERE e.currency = ? AND e.spent_on >= ? AND e.spent_on < ?
     GROUP BY e.category ORDER BY total DESC, e.category`,
    [currency, from, to]
  );
  return rows.map((r) => ({ category: r.category, total: toCents(r.total) }));
}

/** The clients who paid the most in the range. */
export async function topClients(
  { from, to }: Range,
  currency: Currency,
  limit: number
): Promise<{ id: number; name: string; total: Cents }[]> {
  const rows = await db.rows<{ id: number; name: string; total: string }>(
    `SELECT c.id, c.name, SUM(y.amount) AS total FROM payments y JOIN clients c ON c.id = y.client_id
     WHERE y.currency = ? AND y.paid_on >= ? AND y.paid_on < ?
     GROUP BY c.id, c.name ORDER BY total DESC, c.id LIMIT ?`,
    [currency, from, to, limit]
  );
  return rows.map((r) => ({ id: r.id, name: r.name, total: toCents(r.total) }));
}

export interface UnpaidInvoice {
  id: number;
  number: string;
  client_name: string;
  due_date: IsoDate | null;
  status: InvoiceStatus;
  total: string;
  paid: string;
}

/** Sent invoices with something left to pay: oldest due date first, those without one last. */
export const unpaidInvoices = (currency: Currency, limit: number) =>
  db.rows<UnpaidInvoice>(
    `SELECT i.id, i.number, c.name AS client_name, i.due_date, i.status, i.total, i.paid
     FROM ${INVOICES_SQL} i JOIN clients c ON c.id = i.client_id
     WHERE i.state = 'sent' AND i.paid < i.total AND i.currency = ?
     ORDER BY CASE WHEN i.due_date IS NULL THEN 1 ELSE 0 END, i.due_date, i.issue_date, i.id LIMIT ?`,
    [today(), currency, limit]
  );
