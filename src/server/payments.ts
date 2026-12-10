import 'server-only';
import { MONEY_AREAS, type MoneyArea } from '@/lib/crm/areas';
import { PAYMENT_METHODS, isCurrency, isOneOf, type Currency, type PaymentMethod } from '@/lib/crm/constants';
import { isValidIsoDate, today, type IsoDate } from '@/lib/crm/dates';
import { addTo, toCents, type Cents, type MoneyByCurrency } from '@/lib/crm/money';
import { MONEY_AREA_SQL } from './areas';
import { db, like, type Db } from './db';
import { INVOICES_SQL } from './finance';
import { numberSearch } from './invoices';

// Money received. Owners only: every caller starts with requireOwner().
// A payment is never edited: it is deleted and recorded again.

/* ---------------------------------------------------------------- List */

export interface PaymentFilter {
  q: string;
  area: MoneyArea | null;
  method: PaymentMethod | null;
  currency: Currency | null;
  /** Both days included. */
  from: IsoDate | null;
  to: IsoDate | null;
}

/** A date from the query string. */
export const dateParam = (value: string | string[] | undefined): IsoDate | null =>
  typeof value === 'string' && isValidIsoDate(value) ? value : null;

/** From the query string of the list page and of its CSV export. */
export const paymentFilter = (params: Record<string, string | string[] | undefined>): PaymentFilter => ({
  q: typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '',
  area: isOneOf(MONEY_AREAS, params.area) ? params.area : null,
  method: isOneOf(PAYMENT_METHODS, params.method) ? params.method : null,
  currency: isCurrency(params.currency) ? params.currency : null,
  from: dateParam(params.from),
  to: dateParam(params.to),
});

const FROM_SQL = `FROM payments y
  JOIN clients c ON c.id = y.client_id
  LEFT JOIN projects p ON p.id = y.project_id
  LEFT JOIN invoices i ON i.id = y.invoice_id`;

function filterSql({ q, area, method, currency, from, to }: PaymentFilter) {
  const where = ['1 = 1'];
  const params: string[] = [];
  const add = (sql: string, ...values: string[]) => {
    where.push(sql);
    params.push(...values);
  };
  if (q) {
    const columns = ['c.name', 'c.company', 'p.name', 'y.reference', 'y.notes'];
    const values = columns.map(() => like(q));
    const number = numberSearch(q);
    if (number) {
      columns.push('i.number');
      values.push(like(number));
    }
    add(`(${columns.map((column) => `${column} LIKE ?`).join(' OR ')})`, ...values);
  }
  if (area) add(`${MONEY_AREA_SQL} = ?`, area);
  if (method) add('y.method = ?', method);
  if (currency) add('y.currency = ?', currency);
  if (from) add('y.paid_on >= ?', from);
  if (to) add('y.paid_on <= ?', to);
  return { sql: where.join(' AND '), params };
}

/** How many payments match, and what they come to in each currency. */
export async function paymentTotals(filter: PaymentFilter): Promise<{ count: number; totals: MoneyByCurrency }> {
  const { sql, params } = filterSql(filter);
  const rows = await db.rows<{ currency: Currency; n: number; total: string }>(
    `SELECT y.currency, COUNT(*) AS n, SUM(y.amount) AS total ${FROM_SQL} WHERE ${sql} GROUP BY y.currency`,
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

export interface PaymentListItem {
  id: number;
  client_id: number;
  client_name: string;
  client_company: string | null;
  project_id: number | null;
  project_name: string | null;
  invoice_id: number | null;
  invoice_number: string | null;
  amount: string;
  currency: Currency;
  method: PaymentMethod;
  paid_on: IsoDate;
  reference: string | null;
  notes: string | null;
}

/** Latest first. Everything that matches when `page` is left out. */
export function listPayments(filter: PaymentFilter, page?: { limit: number; offset: number }): Promise<PaymentListItem[]> {
  const { sql, params } = filterSql(filter);
  return db.rows<PaymentListItem>(
    `SELECT y.id, y.client_id, c.name AS client_name, c.company AS client_company, y.project_id, p.name AS project_name,
       y.invoice_id, i.number AS invoice_number, y.amount, y.currency, y.method, y.paid_on, y.reference, y.notes
     ${FROM_SQL} WHERE ${sql}
     ORDER BY y.paid_on DESC, y.id DESC${page ? ' LIMIT ? OFFSET ?' : ''}`,
    [...params, ...(page ? [page.limit, page.offset] : [])]
  );
}

/* ---------------------------------------------------------------- Invoices that can be paid */

export interface PayableInvoice {
  id: number;
  number: string;
  clientId: number;
  currency: Currency;
  balance: Cents;
}

/** Sent invoices with something left to pay, oldest first. */
export async function payableInvoices(): Promise<PayableInvoice[]> {
  const rows = await db.rows<{ id: number; number: string; client_id: number; currency: Currency; total: string; paid: string }>(
    `SELECT i.id, i.number, i.client_id, i.currency, i.total, i.paid FROM ${INVOICES_SQL} i
     WHERE i.state = 'sent' AND i.paid < i.total ORDER BY i.issue_date, i.id LIMIT 1000`,
    [today()]
  );
  return rows.map((r) => ({
    id: r.id,
    number: r.number,
    clientId: r.client_id,
    currency: r.currency,
    balance: toCents(r.total) - toCents(r.paid),
  }));
}

/* ---------------------------------------------------------------- Writing */

export interface PaymentValues {
  client_id: number;
  project_id: number | null;
  invoice_id: number | null;
  /** DECIMAL string. */
  amount: string;
  currency: Currency;
  method: PaymentMethod;
  paid_on: IsoDate;
  reference: string | null;
  notes: string | null;
}

const COLUMNS = [
  'client_id',
  'project_id',
  'invoice_id',
  'amount',
  'currency',
  'method',
  'paid_on',
  'reference',
  'notes',
] as const satisfies readonly (keyof PaymentValues)[];

export async function insertPayment(values: PaymentValues, userId: number, tx: Db): Promise<number> {
  const { insertId } = await tx.run(
    `INSERT INTO payments (${COLUMNS.join(', ')}, created_by, created_at)
     VALUES (${COLUMNS.map(() => '?').join(', ')}, ?, ?)`,
    [...COLUMNS.map((column) => values[column]), userId, new Date()]
  );
  return insertId;
}

/** Reads a payment inside a transaction and holds it until the end. */
export const lockPayment = (id: number, tx: Db) =>
  tx.row<PaymentValues & { id: number }>(
    `SELECT y.id, ${COLUMNS.map((column) => `y.${column}`).join(', ')} FROM payments y WHERE y.id = ? FOR UPDATE`,
    [id]
  );
