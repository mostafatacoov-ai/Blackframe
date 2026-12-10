import 'server-only';
import type { Currency, InvoiceState, InvoiceStatus } from '@/lib/crm/constants';
import { today, type IsoDate } from '@/lib/crm/dates';
import { addTo, toCents, type MoneyByCurrency } from '@/lib/crm/money';
import { db, type Db } from './db';

// Shared financial rules. All of this is owner-only: call requireOwner() first.
//
// - Income is money received (payments), on the date it was received.
// - Drafts and void invoices never count. "Outstanding" is what is left on sent invoices.
// - A payment either settles an invoice or stands alone (a deposit, for example).
// - Totals are always per currency.

/**
 * Every invoice with `paid` and its visible `status`. Use as a derived table:
 *   `SELECT ... FROM ${INVOICES_SQL} i WHERE i.status = ?`, with today() as the FIRST parameter.
 */
export const INVOICES_SQL = `(
  SELECT inv.*, COALESCE(pay.paid, 0) AS paid,
    CASE
      WHEN inv.state IN ('draft', 'void') THEN inv.state
      WHEN COALESCE(pay.paid, 0) >= inv.total THEN 'paid'
      WHEN inv.due_date IS NOT NULL AND inv.due_date < ? THEN 'overdue'
      WHEN COALESCE(pay.paid, 0) > 0 THEN 'partial'
      ELSE 'sent'
    END AS status
  FROM invoices inv
  LEFT JOIN (
    SELECT invoice_id, SUM(amount) AS paid FROM payments WHERE invoice_id IS NOT NULL GROUP BY invoice_id
  ) pay ON pay.invoice_id = inv.id
)`;

/** A row of INVOICES_SQL. DECIMAL columns arrive as strings: convert them with toCents(). */
export interface InvoiceRow {
  id: number;
  number: string;
  client_id: number;
  project_id: number | null;
  state: InvoiceState;
  issue_date: IsoDate;
  due_date: IsoDate | null;
  currency: Currency;
  subtotal: string;
  discount: string;
  tax_rate: string;
  tax: string;
  total: string;
  notes: string | null;
  sent_at: Date | null;
  created_at: Date;
  updated_at: Date;
  paid: string;
  status: InvoiceStatus;
}

export interface FinanceSummary {
  /** Total of sent invoices. */
  invoiced: MoneyByCurrency;
  /** Every payment received. */
  received: MoneyByCurrency;
  /** Still owed on sent invoices. */
  outstanding: MoneyByCurrency;
  /** The part of `outstanding` that is past its due date. */
  overdue: MoneyByCurrency;
  expenses: MoneyByCurrency;
}

type Total = { currency: Currency; total: string };

const collect = (rows: Total[]): MoneyByCurrency =>
  rows.reduce<MoneyByCurrency>((sum, r) => addTo(sum, r.currency, toCents(r.total)), {});

/** Totals for everything, one client or one project. Client expenses are those of the client's projects. */
export async function financeSummary(scope: { clientId?: number; projectId?: number } = {}): Promise<FinanceSummary> {
  const filter = (clientColumn: string, projectColumn: string) => {
    const where: string[] = [];
    const params: number[] = [];
    if (scope.clientId) {
      where.push(`${clientColumn} = ?`);
      params.push(scope.clientId);
    }
    if (scope.projectId) {
      where.push(`${projectColumn} = ?`);
      params.push(scope.projectId);
    }
    return { sql: where.length ? ` AND ${where.join(' AND ')}` : '', params };
  };

  const inv = filter('i.client_id', 'i.project_id');
  const pay = filter('client_id', 'project_id');
  const exp = filter('p.client_id', 'e.project_id');

  const [invoices, payments, expenses] = await Promise.all([
    db.rows<{ currency: Currency; invoiced: string; outstanding: string; overdue: string }>(
      `SELECT i.currency, SUM(i.total) AS invoiced,
         SUM(GREATEST(i.total - i.paid, 0)) AS outstanding,
         SUM(CASE WHEN i.status = 'overdue' THEN i.total - i.paid ELSE 0 END) AS overdue
       FROM ${INVOICES_SQL} i WHERE i.state = 'sent'${inv.sql} GROUP BY i.currency`,
      [today(), ...inv.params]
    ),
    db.rows<Total>(`SELECT currency, SUM(amount) AS total FROM payments WHERE 1 = 1${pay.sql} GROUP BY currency`, pay.params),
    db.rows<Total>(
      `SELECT e.currency, SUM(e.amount) AS total FROM expenses e LEFT JOIN projects p ON p.id = e.project_id
       WHERE 1 = 1${exp.sql} GROUP BY e.currency`,
      exp.params
    ),
  ]);

  return {
    invoiced: collect(invoices.map((r) => ({ currency: r.currency, total: r.invoiced }))),
    outstanding: collect(invoices.map((r) => ({ currency: r.currency, total: r.outstanding }))),
    overdue: collect(invoices.map((r) => ({ currency: r.currency, total: r.overdue }))),
    received: collect(payments),
    expenses: collect(expenses),
  };
}

/** Income and expenses between two dates, `to` not included. */
export async function cashFlow(from: IsoDate, to: IsoDate): Promise<{ income: MoneyByCurrency; expenses: MoneyByCurrency }> {
  const [income, expenses] = await Promise.all([
    db.rows<Total>(
      'SELECT currency, SUM(amount) AS total FROM payments WHERE paid_on >= ? AND paid_on < ? GROUP BY currency',
      [from, to]
    ),
    db.rows<Total>(
      'SELECT currency, SUM(amount) AS total FROM expenses WHERE spent_on >= ? AND spent_on < ? GROUP BY currency',
      [from, to]
    ),
  ]);
  return { income: collect(income), expenses: collect(expenses) };
}

/** Next number in the yearly sequence, for example BF-2026-0007. Must run inside the transaction that inserts the invoice. */
export async function nextInvoiceNumber(tx: Db, prefix: string, issueDate: IsoDate): Promise<string> {
  const year = issueDate.slice(0, 4);
  const name = `invoice-${year}`;
  await tx.run('INSERT INTO counters (name, value) VALUES (?, 1) ON DUPLICATE KEY UPDATE value = value + 1', [name]);
  const row = await tx.row<{ value: number }>('SELECT value FROM counters WHERE name = ?', [name]);
  return `${prefix}-${year}-${String(row?.value ?? 1).padStart(4, '0')}`;
}
