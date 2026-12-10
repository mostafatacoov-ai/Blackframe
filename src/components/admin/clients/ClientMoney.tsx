import Link from '@/components/admin/Link';
import { INVOICE_STATUSES, PAYMENT_METHODS, labelOf } from '@/lib/crm/constants';
import { formatDate } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { clientInvoices, clientPayments } from '@/server/clients';
import { financeSummary } from '@/server/finance';
import { Panel, StatusBadge, TableScroll } from '../ui';
import { MoneyFigures } from './MoneyFigures';

const RECENT = 8;

/** A client's totals with the latest invoices and payments. Only render it for owners. */
export async function ClientMoney({ clientId }: { clientId: number }) {
  const [summary, invoices, payments] = await Promise.all([
    financeSummary({ clientId }),
    clientInvoices(clientId, RECENT),
    clientPayments(clientId, RECENT),
  ]);

  return (
    <Panel
      title="Money"
      actions={
        <>
          <Link href={`/admin/finance/payments/new?client=${clientId}`} className="crm-btn-ghost">
            Record payment
          </Link>
          <Link href={`/admin/finance/invoices/new?client=${clientId}`} className="crm-btn-secondary">
            New invoice
          </Link>
        </>
      }
      flush
    >
      <div className="p-4 sm:p-5">
        <MoneyFigures
          items={[
            { label: 'Invoiced', totals: summary.invoiced },
            { label: 'Received', totals: summary.received },
            { label: 'Outstanding', totals: summary.outstanding },
            { label: 'Overdue', totals: summary.overdue, danger: true },
          ]}
        />
      </div>

      {invoices.length > 0 && (
        <div className="border-t border-[color:var(--crm-line)]">
          <h3 className="px-4 pt-4 text-[13px] font-medium text-zinc-300">Latest invoices</h3>
          <TableScroll label="Latest invoices">
            <table className="crm-table">
              <thead>
                <tr>
                  <th scope="col">Invoice</th>
                  <th scope="col" className="hidden sm:table-cell">
                    Issued
                  </th>
                  <th scope="col" className="hidden sm:table-cell">
                    Status
                  </th>
                  <th scope="col" className="num">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>
                      <Link
                        href={`/admin/finance/invoices/${invoice.id}`}
                        className="whitespace-nowrap font-medium text-white underline-offset-4 hover:underline"
                      >
                        {invoice.number}
                      </Link>
                      <span className="mt-1.5 block sm:hidden">
                        <StatusBadge options={INVOICE_STATUSES} value={invoice.status} />
                      </span>
                    </td>
                    <td className="hidden whitespace-nowrap sm:table-cell">{formatDate(invoice.issue_date)}</td>
                    <td className="hidden sm:table-cell">
                      <StatusBadge options={INVOICE_STATUSES} value={invoice.status} />
                    </td>
                    <td className="num whitespace-nowrap">{formatMoney(toCents(invoice.total), invoice.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </div>
      )}

      {payments.length > 0 && (
        <div className="border-t border-[color:var(--crm-line)]">
          <h3 className="px-4 pt-4 text-[13px] font-medium text-zinc-300">Latest payments</h3>
          <TableScroll label="Latest payments">
            <table className="crm-table">
              <thead>
                <tr>
                  <th scope="col">Received</th>
                  <th scope="col" className="hidden sm:table-cell">
                    Method
                  </th>
                  <th scope="col">For</th>
                  <th scope="col" className="num">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="whitespace-nowrap">{formatDate(payment.paid_on)}</td>
                    <td className="hidden sm:table-cell">
                      {labelOf(PAYMENT_METHODS, payment.method)}
                      {payment.reference && (
                        <>
                          {', '}
                          <bdi>{payment.reference}</bdi>
                        </>
                      )}
                    </td>
                    <td>
                      {payment.invoice_id ? (
                        <Link href={`/admin/finance/invoices/${payment.invoice_id}`} className="crm-link whitespace-nowrap">
                          {payment.invoice_number}
                        </Link>
                      ) : (
                        <span className="text-zinc-400">No invoice</span>
                      )}
                    </td>
                    <td className="num whitespace-nowrap">{formatMoney(toCents(payment.amount), payment.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </div>
      )}

      {invoices.length === 0 && payments.length === 0 && (
        <p className="border-t border-[color:var(--crm-line)] px-4 py-4 text-sm text-zinc-400 sm:px-5">
          No invoices or payments yet.
        </p>
      )}
    </Panel>
  );
}
