import type { NextRequest } from 'next/server';
import { PAYMENT_METHODS, labelOf } from '@/lib/crm/constants';
import { today } from '@/lib/crm/dates';
import { requirePermission } from '@/server/auth/session';
import { csvResponse } from '@/server/csv';
import { listPayments, paymentFilter } from '@/server/payments';

/** Every payment that matches the filters of the list the link was on. */
export async function GET(request: NextRequest) {
  await requirePermission('finance');
  const payments = await listPayments(paymentFilter(Object.fromEntries(request.nextUrl.searchParams)));

  return csvResponse(
    `payments-${today()}.csv`,
    ['Received', 'Client', 'Company', 'Invoice', 'Project', 'Currency', 'Amount', 'Method', 'Reference', 'Notes'],
    payments.map((payment) => [
      payment.paid_on,
      payment.client_name,
      payment.client_company,
      payment.invoice_number,
      payment.project_name,
      payment.currency,
      payment.amount,
      labelOf(PAYMENT_METHODS, payment.method),
      payment.reference,
      payment.notes,
    ])
  );
}
