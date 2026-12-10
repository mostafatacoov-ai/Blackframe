import 'server-only';
import { cache } from 'react';
import { MONEY_AREAS, type MoneyArea } from '@/lib/crm/areas';
import {
  INVOICE_STATUSES,
  isCurrency,
  isOneOf,
  type Currency,
  type InvoiceState,
  type InvoiceStatus,
  type PaymentMethod,
} from '@/lib/crm/constants';
import { today, type IsoDate } from '@/lib/crm/dates';
import { normaliseDigits, toCents, type Cents } from '@/lib/crm/money';
import { MONEY_AREA_SQL } from './areas';
import { db, like, type Db, type SqlParam } from './db';
import { INVOICES_SQL, type InvoiceRow } from './finance';

// Owners only: every caller starts with requireOwner().
// A draft can be changed and deleted. Once sent, an invoice is fixed and can only go back to
// draft or be voided, both only while nothing has been paid on it.

const FROM_SQL = `FROM ${INVOICES_SQL} i
  JOIN clients c ON c.id = i.client_id
  LEFT JOIN projects p ON p.id = i.project_id`;

/** Invoice numbers are plain ASCII, and comparing that column with Arabic text is an error in MySQL. */
export const numberSearch = (q: string): string | null => {
  const plain = normaliseDigits(q);
  return /^[\x20-\x7E]+$/.test(plain) ? plain : null;
};

/* ---------------------------------------------------------------- List */

export interface InvoiceFilter {
  q: string;
  status: InvoiceStatus | null;
  currency: Currency | null;
  area: MoneyArea | null;
}

/** From the query string of the list page and of its CSV export. */
export const invoiceFilter = (params: Record<string, string | string[] | undefined>): InvoiceFilter => ({
  q: typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '',
  status: isOneOf(INVOICE_STATUSES, params.status) ? params.status : null,
  currency: isCurrency(params.currency) ? params.currency : null,
  area: isOneOf(MONEY_AREAS, params.area) ? params.area : null,
});

function filterSql({ q, currency, area }: Omit<InvoiceFilter, 'status'>) {
  const where = ['1 = 1'];
  const params: string[] = [];
  if (q) {
    const matches = ['c.name LIKE ?', 'c.company LIKE ?'];
    params.push(like(q), like(q));
    const number = numberSearch(q);
    if (number) {
      matches.push('i.number LIKE ?');
      params.push(like(number));
    }
    where.push(`(${matches.join(' OR ')})`);
  }
  if (currency) {
    where.push('i.currency = ?');
    params.push(currency);
  }
  if (area) {
    where.push(`${MONEY_AREA_SQL} = ?`);
    params.push(area);
  }
  return { sql: where.join(' AND '), params };
}

export async function invoiceCounts(
  filter: Omit<InvoiceFilter, 'status'>
): Promise<{ all: number; byStatus: Record<InvoiceStatus, number> }> {
  const { sql, params } = filterSql(filter);
  const rows = await db.rows<{ status: InvoiceStatus; n: number }>(
    `SELECT i.status, COUNT(*) AS n ${FROM_SQL} WHERE ${sql} GROUP BY i.status`,
    [today(), ...params]
  );
  const byStatus: Record<InvoiceStatus, number> = { draft: 0, sent: 0, partial: 0, overdue: 0, paid: 0, void: 0 };
  let all = 0;
  for (const { status, n } of rows) {
    byStatus[status] = n;
    all += n;
  }
  return { all, byStatus };
}

export interface InvoiceListItem extends InvoiceRow {
  client_name: string;
  client_company: string | null;
  project_name: string | null;
}

/** Newest first. Everything that matches when `page` is left out. */
export function listInvoices(filter: InvoiceFilter, page?: { limit: number; offset: number }): Promise<InvoiceListItem[]> {
  const { sql, params } = filterSql(filter);
  return db.rows<InvoiceListItem>(
    `SELECT i.*, c.name AS client_name, c.company AS client_company, p.name AS project_name
     ${FROM_SQL} WHERE ${sql}${filter.status ? ' AND i.status = ?' : ''}
     ORDER BY i.issue_date DESC, i.id DESC${page ? ' LIMIT ? OFFSET ?' : ''}`,
    [
      today(),
      ...params,
      ...(filter.status ? [filter.status] : []),
      ...(page ? [page.limit, page.offset] : []),
    ]
  );
}

/** What is still owed. Null for drafts and void invoices, where nobody owes anything. */
export const balanceOf = (invoice: { state: InvoiceState; total: string; paid: string }): Cents | null =>
  invoice.state === 'sent' ? Math.max(toCents(invoice.total) - toCents(invoice.paid), 0) : null;

/* ---------------------------------------------------------------- One invoice */

export interface Invoice extends InvoiceListItem {
  client_email: string | null;
  client_phone: string | null;
  client_address: string | null;
  client_city: string | null;
  client_country: string | null;
  client_tax_number: string | null;
}

export const getInvoice = cache((id: number) =>
  db.row<Invoice>(
    `SELECT i.*, p.name AS project_name, c.name AS client_name, c.company AS client_company, c.email AS client_email,
       c.phone AS client_phone, c.address AS client_address, c.city AS client_city, c.country AS client_country,
       c.tax_number AS client_tax_number
     ${FROM_SQL} WHERE i.id = ?`,
    [today(), id]
  )
);

export interface InvoiceItem {
  id: number;
  description: string;
  quantity: string;
  unit_price: string;
  amount: string;
}

export const invoiceItems = (invoiceId: number) =>
  db.rows<InvoiceItem>(
    `SELECT t.id, t.description, t.quantity, t.unit_price, t.amount FROM invoice_items t
     WHERE t.invoice_id = ? ORDER BY t.line_no, t.id`,
    [invoiceId]
  );

export interface InvoicePayment {
  id: number;
  amount: string;
  currency: Currency;
  method: PaymentMethod;
  paid_on: IsoDate;
  reference: string | null;
  notes: string | null;
}

export const invoicePayments = (invoiceId: number) =>
  db.rows<InvoicePayment>(
    `SELECT y.id, y.amount, y.currency, y.method, y.paid_on, y.reference, y.notes FROM payments y
     WHERE y.invoice_id = ? ORDER BY y.paid_on, y.id`,
    [invoiceId]
  );

/* ---------------------------------------------------------------- Writing */

/** Amounts are DECIMAL strings. */
export interface InvoiceValues {
  client_id: number;
  project_id: number | null;
  issue_date: IsoDate;
  due_date: IsoDate | null;
  currency: Currency;
  subtotal: string;
  discount: string;
  tax_rate: string;
  tax: string;
  total: string;
  notes: string | null;
}

export type InvoiceItemValues = Omit<InvoiceItem, 'id'>;

const COLUMNS = [
  'client_id',
  'project_id',
  'issue_date',
  'due_date',
  'currency',
  'subtotal',
  'discount',
  'tax_rate',
  'tax',
  'total',
  'notes',
] as const satisfies readonly (keyof InvoiceValues)[];

/**
 * Reads an invoice inside a transaction and holds it until the end. Make it the first query of the
 * transaction: what is read afterwards then includes whatever the previous holder changed.
 */
export const lockInvoice = (id: number, tx: Db) =>
  tx.row<{
    id: number;
    number: string;
    state: InvoiceState;
    client_id: number;
    project_id: number | null;
    currency: Currency;
    total: string;
  }>(
    `SELECT i.id, i.number, i.state, i.client_id, i.project_id, i.currency, i.total
     FROM invoices i WHERE i.id = ? FOR UPDATE`,
    [id]
  );

export async function paidOnInvoice(id: number, tx: Db): Promise<{ count: number; paid: Cents }> {
  const row = await tx.row<{ n: number; paid: string | null }>(
    'SELECT COUNT(*) AS n, SUM(y.amount) AS paid FROM payments y WHERE y.invoice_id = ?',
    [id]
  );
  return { count: row?.n ?? 0, paid: toCents(row?.paid) };
}

async function insertItems(invoiceId: number, items: InvoiceItemValues[], tx: Db): Promise<void> {
  const params: SqlParam[] = items.flatMap((item, i) => [
    invoiceId,
    i + 1,
    item.description,
    item.quantity,
    item.unit_price,
    item.amount,
  ]);
  await tx.run(
    `INSERT INTO invoice_items (invoice_id, line_no, description, quantity, unit_price, amount)
     VALUES ${items.map(() => '(?, ?, ?, ?, ?, ?)').join(', ')}`,
    params
  );
}

export async function insertInvoice(
  number: string,
  values: InvoiceValues,
  items: InvoiceItemValues[],
  userId: number,
  tx: Db
): Promise<number> {
  const now = new Date();
  const { insertId } = await tx.run(
    `INSERT INTO invoices (number, state, ${COLUMNS.join(', ')}, created_by, created_at, updated_at)
     VALUES (?, 'draft', ${COLUMNS.map(() => '?').join(', ')}, ?, ?, ?)`,
    [number, ...COLUMNS.map((column) => values[column]), userId, now, now]
  );
  await insertItems(insertId, items, tx);
  return insertId;
}

/** Replaces everything but the number and the state. The caller has checked that it is a draft. */
export async function updateInvoice(id: number, values: InvoiceValues, items: InvoiceItemValues[], tx: Db): Promise<void> {
  await tx.run(`UPDATE invoices SET ${COLUMNS.map((column) => `${column} = ?`).join(', ')} WHERE id = ?`, [
    ...COLUMNS.map((column) => values[column]),
    id,
  ]);
  await tx.run('DELETE FROM invoice_items WHERE invoice_id = ?', [id]);
  await insertItems(id, items, tx);
}
