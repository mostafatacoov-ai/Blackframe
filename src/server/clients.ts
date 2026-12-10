import 'server-only';
import { cache } from 'react';
import {
  CLIENT_STATUSES,
  OPEN_PROJECT_STATUSES,
  isOneOf,
  type ClientStatus,
  type Currency,
  type InvoiceStatus,
  type PaymentMethod,
  type RequestSource,
  type RequestStatus,
  type ServiceType,
} from '@/lib/crm/constants';
import { today, type IsoDate } from '@/lib/crm/dates';
import { addTo, toCents, type MoneyByCurrency } from '@/lib/crm/money';
import { phoneSearchDigits } from '@/lib/crm/phone';
import { db, like, type Db } from './db';
import { INVOICES_SQL } from './finance';

/** The fields of the client form, as stored. */
export interface ClientValues {
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  city: string | null;
  country: string | null;
  address: string | null;
  tax_number: string | null;
  status: ClientStatus;
  source: RequestSource | null;
  currency: Currency;
  notes: string | null;
}

export interface Client extends ClientValues {
  id: number;
  created_at: Date;
}

const COLUMNS = [
  'name',
  'company',
  'email',
  'phone',
  'website',
  'city',
  'country',
  'address',
  'tax_number',
  'status',
  'source',
  'currency',
  'notes',
] as const satisfies readonly (keyof ClientValues)[];

const SELECT_COLUMNS = `c.id, ${COLUMNS.map((column) => `c.${column}`).join(', ')}, c.created_at`;

export const getClient = cache((id: number) =>
  db.row<Client>(`SELECT ${SELECT_COLUMNS} FROM clients c WHERE c.id = ?`, [id])
);

/** Reads a client inside a transaction and holds it until the end. */
export const lockClient = (id: number, tx: Db) =>
  tx.row<Client>(`SELECT ${SELECT_COLUMNS} FROM clients c WHERE c.id = ? FOR UPDATE`, [id]);

export async function insertClient(values: ClientValues, userId: number, tx: Db): Promise<number> {
  const now = new Date();
  const { insertId } = await tx.run(
    `INSERT INTO clients (${COLUMNS.join(', ')}, created_by, created_at, updated_at)
     VALUES (${COLUMNS.map(() => '?').join(', ')}, ?, ?, ?)`,
    [...COLUMNS.map((column) => values[column]), userId, now, now]
  );
  return insertId;
}

export const updateClient = (id: number, values: ClientValues, tx: Db) =>
  tx.run(`UPDATE clients SET ${COLUMNS.map((column) => `${column} = ?`).join(', ')} WHERE id = ?`, [
    ...COLUMNS.map((column) => values[column]),
    id,
  ]);

/* ---------------------------------------------------------------- List */

export interface ClientFilter {
  q: string;
  status: ClientStatus | null;
}

/** From the query string of the list page and of its CSV export. */
export const clientFilter = (params: Record<string, string | string[] | undefined>): ClientFilter => ({
  q: typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '',
  status: isOneOf(CLIENT_STATUSES, params.status) ? params.status : null,
});

const PHONE_DIGITS = "REGEXP_REPLACE(c.phone, '[^0-9]', '')";

function searchSql(q: string) {
  if (!q) return { sql: '1 = 1', params: [] };
  const columns = ['c.name', 'c.company', 'c.email', 'c.phone', 'c.city'];
  const where = columns.map((column) => `${column} LIKE ?`);
  const params = columns.map(() => like(q));

  const digits = phoneSearchDigits(q);
  if (digits) {
    where.push(`${PHONE_DIGITS} LIKE ?`);
    params.push(like(digits));
  }
  return { sql: `(${where.join(' OR ')})`, params };
}

export async function clientCounts(q: string): Promise<{ all: number; byStatus: Record<ClientStatus, number> }> {
  const search = searchSql(q);
  const rows = await db.rows<{ status: ClientStatus; n: number }>(
    `SELECT c.status, COUNT(*) AS n FROM clients c WHERE ${search.sql} GROUP BY c.status`,
    search.params
  );
  const byStatus: Record<ClientStatus, number> = { active: 0, prospect: 0, inactive: 0 };
  let all = 0;
  for (const row of rows) {
    byStatus[row.status] = row.n;
    all += row.n;
  }
  return { all, byStatus };
}

export interface ClientListItem extends Client {
  open_projects: number;
}

/** Newest first. Everything that matches when `page` is left out. */
export function listClients(filter: ClientFilter, page?: { limit: number; offset: number }): Promise<ClientListItem[]> {
  const search = searchSql(filter.q);
  return db.rows<ClientListItem>(
    `SELECT ${SELECT_COLUMNS}, COALESCE(p.open_projects, 0) AS open_projects
     FROM clients c
     LEFT JOIN (
       SELECT client_id, COUNT(*) AS open_projects FROM projects WHERE status IN (?) GROUP BY client_id
     ) p ON p.client_id = c.id
     WHERE ${search.sql}${filter.status ? ' AND c.status = ?' : ''}
     ORDER BY c.id DESC${page ? ' LIMIT ? OFFSET ?' : ''}`,
    [
      OPEN_PROJECT_STATUSES,
      ...search.params,
      ...(filter.status ? [filter.status] : []),
      ...(page ? [page.limit, page.offset] : []),
    ]
  );
}

/* ---------------------------------------------------------------- Duplicates */

export interface SimilarClient {
  id: number;
  name: string;
  company: string | null;
  sameEmail: boolean;
}

/**
 * Other clients with the same email address or phone number. Phone numbers are compared by their
 * last nine digits, so that 0101... and +20 101... are the same.
 */
export async function similarClients(
  contact: { email: string | null; phone: string | null },
  exceptId: number | null
): Promise<SimilarClient[]> {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (contact.email) {
    where.push('c.email = ?');
    params.push(contact.email);
  }
  const digits = contact.phone?.replace(/\D/g, '').slice(-9);
  if (digits) {
    where.push(`RIGHT(${PHONE_DIGITS}, 9) = ?`);
    params.push(digits);
  }
  if (!where.length) return [];

  const rows = await db.rows<{ id: number; name: string; company: string | null; email: string | null }>(
    `SELECT c.id, c.name, c.company, c.email FROM clients c
     WHERE (${where.join(' OR ')}) AND c.id <> ? ORDER BY c.id LIMIT 5`,
    [...params, exceptId ?? 0]
  );
  return rows.map(({ email, ...row }) => ({
    ...row,
    sameEmail: Boolean(contact.email) && email?.toLowerCase() === contact.email,
  }));
}

/* ---------------------------------------------------------------- Records of one client */

export interface ClientRequest {
  id: number;
  type: ServiceType;
  status: RequestStatus;
  is_24h: number;
  created_at: Date;
}

export const clientRequests = (clientId: number) =>
  db.rows<ClientRequest>(
    'SELECT r.id, r.type, r.status, r.is_24h, r.created_at FROM requests r WHERE r.client_id = ? ORDER BY r.id DESC',
    [clientId]
  );

/** What keeps a client from being deleted. */
export async function clientDependants(id: number, on: Db = db): Promise<{ projects: number; invoices: number; payments: number }> {
  const row = await on.row<{ projects: number; invoices: number; payments: number }>(
    `SELECT (SELECT COUNT(*) FROM projects p WHERE p.client_id = ?) AS projects,
       (SELECT COUNT(*) FROM invoices i WHERE i.client_id = ?) AS invoices,
       (SELECT COUNT(*) FROM payments y WHERE y.client_id = ?) AS payments`,
    [id, id, id]
  );
  return row ?? { projects: 0, invoices: 0, payments: 0 };
}

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' });

/** { projects: 2, invoices: 1, payments: 0 } -> '2 projects and 1 invoice'. Empty when all are zero. */
export const describeCounts = (counts: Record<string, number>): string =>
  listFormat.format(
    Object.entries(counts)
      .filter(([, n]) => n > 0)
      .map(([plural, n]) => `${n} ${n === 1 ? plural.replace(/s$/, '') : plural}`)
  );

/* ---------------------------------------------------------------- Money: owners only */

/** What each client still owes on sent invoices. All clients when `ids` is left out. */
export async function outstandingByClient(ids?: number[]): Promise<Map<number, MoneyByCurrency>> {
  const result = new Map<number, MoneyByCurrency>();
  if (ids && !ids.length) return result;
  const rows = await db.rows<{ client_id: number; currency: Currency; outstanding: string }>(
    `SELECT i.client_id, i.currency, SUM(i.total - i.paid) AS outstanding
     FROM ${INVOICES_SQL} i
     WHERE i.state = 'sent' AND i.paid < i.total${ids ? ' AND i.client_id IN (?)' : ''}
     GROUP BY i.client_id, i.currency`,
    ids ? [today(), ids] : [today()]
  );
  for (const row of rows) {
    result.set(row.client_id, addTo(result.get(row.client_id) ?? {}, row.currency, toCents(row.outstanding)));
  }
  return result;
}

export interface ClientInvoice {
  id: number;
  number: string;
  issue_date: IsoDate;
  due_date: IsoDate | null;
  currency: Currency;
  total: string;
  paid: string;
  status: InvoiceStatus;
}

export const clientInvoices = (clientId: number, limit: number) =>
  db.rows<ClientInvoice>(
    `SELECT i.id, i.number, i.issue_date, i.due_date, i.currency, i.total, i.paid, i.status
     FROM ${INVOICES_SQL} i WHERE i.client_id = ? ORDER BY i.issue_date DESC, i.id DESC LIMIT ?`,
    [today(), clientId, limit]
  );

export interface ClientPayment {
  id: number;
  paid_on: IsoDate;
  amount: string;
  currency: Currency;
  method: PaymentMethod;
  reference: string | null;
  invoice_id: number | null;
  invoice_number: string | null;
}

export const clientPayments = (clientId: number, limit: number) =>
  db.rows<ClientPayment>(
    `SELECT y.id, y.paid_on, y.amount, y.currency, y.method, y.reference, y.invoice_id, i.number AS invoice_number
     FROM payments y LEFT JOIN invoices i ON i.id = y.invoice_id
     WHERE y.client_id = ? ORDER BY y.paid_on DESC, y.id DESC LIMIT ?`,
    [clientId, limit]
  );
