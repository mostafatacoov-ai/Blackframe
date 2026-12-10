import type { NextRequest } from 'next/server';
import { INVOICE_STATUSES, labelOf } from '@/lib/crm/constants';
import { today } from '@/lib/crm/dates';
import { toDecimal } from '@/lib/crm/money';
import { requirePermission } from '@/server/auth/session';
import { csvResponse } from '@/server/csv';
import { balanceOf, invoiceFilter, listInvoices } from '@/server/invoices';

/** Every invoice that matches the filters of the list the link was on. */
export async function GET(request: NextRequest) {
  await requirePermission('finance');
  const invoices = await listInvoices(invoiceFilter(Object.fromEntries(request.nextUrl.searchParams)));

  return csvResponse(
    `invoices-${today()}.csv`,
    [
      'Number',
      'Client',
      'Company',
      'Project',
      'Issued',
      'Due',
      'Status',
      'Currency',
      'Subtotal',
      'Discount',
      'Tax %',
      'Tax',
      'Total',
      'Paid',
      'Balance',
    ],
    invoices.map((invoice) => {
      const balance = balanceOf(invoice);
      return [
        invoice.number,
        invoice.client_name,
        invoice.client_company,
        invoice.project_name,
        invoice.issue_date,
        invoice.due_date,
        labelOf(INVOICE_STATUSES, invoice.status),
        invoice.currency,
        invoice.subtotal,
        invoice.discount,
        invoice.tax_rate,
        invoice.tax,
        invoice.total,
        invoice.paid,
        balance === null ? '' : toDecimal(balance),
      ];
    })
  );
}
