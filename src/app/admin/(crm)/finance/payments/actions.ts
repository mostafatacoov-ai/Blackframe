'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { PAYMENT_METHODS } from '@/lib/crm/constants';
import { formatDate, today } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { runAction } from '@/server/action';
import { logActivity } from '@/server/activities';
import { requirePermission } from '@/server/auth/session';
import { lockClient } from '@/server/clients';
import { transaction, type Db } from '@/server/db';
import { readForm } from '@/server/form';
import { lockInvoice, paidOnInvoice } from '@/server/invoices';
import { insertPayment, lockPayment, type PaymentValues } from '@/server/payments';
import { lockProject } from '@/server/projects';

const CHECK = 'Check the highlighted fields.';

/**
 * Writes a payment to the timelines. The amount only goes to the invoice: the whole team can read
 * a client's timeline, and amounts are for owners.
 */
async function logPayment(
  payment: PaymentValues,
  what: 'received' | 'deleted',
  invoiceNumber: string | null,
  userId: number,
  tx: Db
): Promise<void> {
  if (payment.invoice_id) {
    const amount = formatMoney(toCents(payment.amount), payment.currency);
    const body =
      what === 'received' ? `Payment of ${amount} received` : `Payment of ${amount} from ${formatDate(payment.paid_on)} deleted`;
    await logActivity({ entity: 'invoice', entityId: payment.invoice_id, body, userId }, tx);
  }
  const subject = invoiceNumber ? `Payment for invoice ${invoiceNumber}` : 'Payment without an invoice';
  const body = what === 'received' ? `${subject} received` : `${subject} from ${formatDate(payment.paid_on)} deleted`;
  await logActivity({ entity: 'client', entityId: payment.client_id, body, userId }, tx);
}

export async function recordPayment(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('finance');
    const f = readForm(formData);
    const forInvoice = f.raw('invoice_id') !== '';
    const invoiceId = f.id('invoice_id', 'Invoice', { required: forInvoice });
    const clientId = forInvoice ? null : f.id('client_id', 'Client', { required: true });
    const projectId = forInvoice ? null : f.id('project_id', 'Project');
    const currency = forInvoice ? null : f.currency();

    const amount = f.money('amount', 'Amount', { required: true, min: 1 });
    const method = f.option('method', 'Method', PAYMENT_METHODS);
    const paid_on = f.date('paid_on', 'Date', { required: true });
    if (paid_on && paid_on > today()) f.fail('paid_on', "The date can't be in the future.");
    const reference = f.text('reference', 'Reference', { max: 120 });
    const notes = f.text('notes', 'Notes', { max: 500 });
    if (f.invalid || !amount || !paid_on) return f.error();
    const details = { amount, method, paid_on, reference, notes };

    const problem = await transaction(async (tx): Promise<ActionState | null> => {
      let payment: PaymentValues;
      let invoiceNumber: string | null = null;

      if (invoiceId) {
        // The lock comes first, so two payments at the same moment can't both use the same balance.
        const invoice = await lockInvoice(invoiceId, tx);
        if (!invoice) return failure('This invoice no longer exists.');
        if (invoice.state === 'draft') return failure('This invoice is still a draft. Mark it as sent first.');
        if (invoice.state === 'void') return failure("This invoice is void, so it can't be paid.");

        const balance = toCents(invoice.total) - (await paidOnInvoice(invoice.id, tx)).paid;
        if (balance <= 0) return failure('This invoice is already paid in full.');
        if (toCents(amount) > balance) {
          return failure(CHECK, { amount: `Only ${formatMoney(balance, invoice.currency)} is left to pay on this invoice.` });
        }
        // Client, project and currency follow the invoice, whatever was posted.
        payment = {
          ...details,
          invoice_id: invoice.id,
          client_id: invoice.client_id,
          project_id: invoice.project_id,
          currency: invoice.currency,
        };
        invoiceNumber = invoice.number;
      } else {
        if (!clientId || !currency) return failure(CHECK);
        if (!(await lockClient(clientId, tx))) return failure(CHECK, { client_id: 'This client no longer exists.' });
        if (projectId && (await lockProject(projectId, tx))?.client_id !== clientId) {
          return failure(CHECK, { project_id: 'Choose a project of this client.' });
        }
        payment = { ...details, invoice_id: null, client_id: clientId, project_id: projectId, currency };
      }

      await insertPayment(payment, user.id, tx);
      await logPayment(payment, 'received', invoiceNumber, user.id, tx);
      return null;
    });
    if (problem) return problem;

    revalidatePath('/admin', 'layout');
    redirect(invoiceId ? `/admin/finance/invoices/${invoiceId}?flash=created` : '/admin/finance/payments?flash=created');
  });
}

export async function deletePayment(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('finance');
    const f = readForm(formData);
    const id = f.id('id', 'Payment', { required: true });

    const deleted =
      id !== null &&
      (await transaction(async (tx) => {
        const payment = await lockPayment(id, tx);
        if (!payment) return false;
        const invoice = payment.invoice_id
          ? await tx.row<{ number: string }>('SELECT i.number FROM invoices i WHERE i.id = ?', [payment.invoice_id])
          : null;
        await tx.run('DELETE FROM payments WHERE id = ?', [id]);
        await logPayment(payment, 'deleted', invoice?.number ?? null, user.id, tx);
        return true;
      }));

    revalidatePath('/admin', 'layout');
    return deleted ? success('Payment deleted.') : failure('This payment no longer exists.');
  });
}
