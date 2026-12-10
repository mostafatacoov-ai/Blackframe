'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { readFigures, type LineText } from '@/components/admin/finance/invoice-figures';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import type { InvoiceState } from '@/lib/crm/constants';
import { toDecimal } from '@/lib/crm/money';
import { runAction } from '@/server/action';
import { deleteActivities, logActivity } from '@/server/activities';
import { requirePermission } from '@/server/auth/session';
import { lockClient } from '@/server/clients';
import { transaction, type Db } from '@/server/db';
import { nextInvoiceNumber } from '@/server/finance';
import { readForm } from '@/server/form';
import {
  insertInvoice,
  lockInvoice,
  paidOnInvoice,
  updateInvoice,
  type InvoiceItemValues,
  type InvoiceValues,
} from '@/server/invoices';
import { lockProject } from '@/server/projects';
import { getBusinessSettings } from '@/server/settings';

type Form = ReturnType<typeof readForm>;

const GONE = 'This invoice no longer exists.';

/** The rows of the editor, posted as JSON. Null when it isn't what the editor sends. */
function readLines(json: string): LineText[] | null {
  let rows: unknown;
  try {
    rows = JSON.parse(json);
  } catch {
    return null;
  }
  if (!Array.isArray(rows) || rows.length > 1000) return null;

  const text = (value: unknown) =>
    // Control characters have no place here; line breaks and tabs stay. Same rule as readForm().
    typeof value === 'string' ? value.replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '') : '';
  return rows.map((row: Record<string, unknown> | null, i) => ({
    key: typeof row?.key === 'string' && /^\d{1,9}$/.test(row.key) ? row.key : `x${i}`,
    description: text(row?.description),
    quantity: text(row?.quantity),
    price: text(row?.price),
  }));
}

/** Every amount is worked out here from the typed text. Totals from the browser are never used. */
function readInvoice(f: Form): { values: InvoiceValues; items: InvoiceItemValues[] } | null {
  const client_id = f.id('client_id', 'Client', { required: true });
  const project_id = f.id('project_id', 'Project');
  const issue_date = f.date('issue_date', 'Issue date', { required: true });
  const due_date = f.date('due_date', 'Due date');
  const currency = f.currency();
  const notes = f.text('notes', 'Notes', { max: 5000 });
  if (issue_date && due_date && due_date < issue_date) f.fail('due_date', 'The due date is before the issue date.');

  const lines = readLines(f.raw('items'));
  if (!lines) f.fail('items', 'The lines could not be read. Reload the page and try again.');
  const figures = readFigures({ lines: lines ?? [], discount: f.raw('discount'), taxRate: f.raw('tax_rate') });
  for (const [name, message] of Object.entries(figures.errors)) f.fail(name, message);

  if (f.invalid || !client_id || !issue_date) return null;
  const { totals } = figures;
  return {
    values: {
      client_id,
      project_id,
      issue_date,
      due_date,
      currency,
      subtotal: toDecimal(totals.subtotal),
      discount: toDecimal(totals.discount),
      tax_rate: toDecimal(figures.taxRateBps),
      tax: toDecimal(totals.tax),
      total: toDecimal(totals.total),
      notes,
    },
    items: figures.lines.map((line) => ({
      description: line.description,
      quantity: `${Math.floor(line.quantityMilli / 1000)}.${String(line.quantityMilli % 1000).padStart(3, '0')}`,
      unit_price: toDecimal(line.unitPrice),
      amount: toDecimal(line.amount),
    })),
  };
}

/** The client has to exist, and the project has to be one of theirs. */
async function checkParties({ client_id, project_id }: InvoiceValues, tx: Db): Promise<ActionState | null> {
  if (!(await lockClient(client_id, tx))) {
    return failure('Check the highlighted fields.', { client_id: 'This client no longer exists.' });
  }
  if (project_id && (await lockProject(project_id, tx))?.client_id !== client_id) {
    return failure('Check the highlighted fields.', { project_id: 'Choose a project of this client.' });
  }
  return null;
}

export async function createInvoice(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('finance');
    const f = readForm(formData);
    const invoice = readInvoice(f);
    if (!invoice) return f.error();

    const { invoicePrefix } = await getBusinessSettings();
    const result = await transaction(async (tx) => {
      const problem = await checkParties(invoice.values, tx);
      if (problem) return problem;
      const number = await nextInvoiceNumber(tx, invoicePrefix, invoice.values.issue_date);
      const id = await insertInvoice(number, invoice.values, invoice.items, user.id, tx);
      await logActivity({ entity: 'invoice', entityId: id, body: 'Draft created', userId: user.id }, tx);
      return id;
    });
    if (typeof result !== 'number') return result;

    revalidatePath('/admin', 'layout');
    redirect(`/admin/finance/invoices/${result}?flash=created`);
  });
}

export async function saveInvoice(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('finance');
    const f = readForm(formData);
    const id = f.id('id', 'Invoice', { required: true });
    if (!id) return failure(GONE);
    const invoice = readInvoice(f);
    if (!invoice) return f.error();

    const problem = await transaction(async (tx): Promise<ActionState | null> => {
      const before = await lockInvoice(id, tx);
      if (!before) return failure(GONE);
      if (before.state !== 'draft') {
        return failure('Nothing was saved: this invoice is no longer a draft. Move it back to draft to change it.');
      }
      const wrongParty = await checkParties(invoice.values, tx);
      if (wrongParty) return wrongParty;
      await updateInvoice(id, invoice.values, invoice.items, tx);
      await logActivity({ entity: 'invoice', entityId: id, body: 'Draft changed', userId: user.id }, tx);
      return null;
    });
    if (problem) return problem;

    revalidatePath('/admin', 'layout');
    redirect(`/admin/finance/invoices/${id}?flash=saved`);
  });
}

const NEXT_STATES: Record<InvoiceState, InvoiceState[]> = { draft: ['sent'], sent: ['draft', 'void'], void: [] };
const STATE_NAMES: Record<InvoiceState, string> = { draft: 'a draft', sent: 'marked as sent', void: 'void' };

/** Posts `to`: 'sent', 'draft' or 'void'. */
export async function changeInvoiceState(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('finance');
    const f = readForm(formData);
    const id = f.id('id', 'Invoice', { required: true });
    const to = (['sent', 'draft', 'void'] as const).find((state) => state === f.raw('to'));
    if (!id || !to) return failure(GONE);

    const result = await transaction(async (tx): Promise<ActionState> => {
      const invoice = await lockInvoice(id, tx);
      if (!invoice) return failure(GONE);
      if (!NEXT_STATES[invoice.state].includes(to)) {
        return failure(`Nothing was changed: this invoice is ${STATE_NAMES[invoice.state]}.`);
      }
      if (to !== 'sent' && (await paidOnInvoice(id, tx)).count > 0) {
        return failure('This invoice has payments. Delete them first, then try again.');
      }

      const now = new Date();
      if (to === 'void') await tx.run("UPDATE invoices SET state = 'void' WHERE id = ?", [id]);
      else await tx.run('UPDATE invoices SET state = ?, sent_at = ? WHERE id = ?', [to, to === 'sent' ? now : null, id]);

      const what = { sent: 'Marked as sent', draft: 'Moved back to draft', void: 'Voided' }[to];
      await logActivity({ entity: 'invoice', entityId: id, body: what, userId: user.id }, tx);
      await logActivity(
        { entity: 'client', entityId: invoice.client_id, body: `Invoice ${invoice.number}: ${what.toLowerCase()}`, userId: user.id },
        tx
      );
      return success(`${invoice.number} is now ${STATE_NAMES[to]}.`);
    });
    revalidatePath('/admin', 'layout');
    return result;
  });
}

export async function deleteInvoice(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('finance');
    const f = readForm(formData);
    const id = f.id('id', 'Invoice', { required: true });
    if (!id) return failure(GONE);

    const problem = await transaction(async (tx): Promise<ActionState | null> => {
      const invoice = await lockInvoice(id, tx);
      if (!invoice) return failure(GONE);
      if (invoice.state !== 'draft') return failure('Only drafts can be deleted. Void this invoice instead.');
      await tx.run('DELETE FROM invoices WHERE id = ?', [id]);
      await deleteActivities('invoice', id, tx);
      // Explains the gap in the numbers.
      await logActivity(
        { entity: 'client', entityId: invoice.client_id, body: `Draft invoice ${invoice.number} deleted`, userId: user.id },
        tx
      );
      return null;
    });
    if (problem) return problem;

    revalidatePath('/admin', 'layout');
    redirect('/admin/finance/invoices?flash=deleted');
  });
}
