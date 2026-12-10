import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { MessageCircle } from 'lucide-react';
import { DeletePayment } from '@/components/admin/finance/DeletePayment';
import { InvoiceSheet } from '@/components/admin/finance/InvoiceSheet';
import { PrintButton } from '@/components/admin/finance/PrintButton';
import { invoiceMessage } from '@/components/admin/finance/invoice-message';
import { ActionButton } from '@/components/admin/form';
import { Timeline } from '@/components/admin/Timeline';
import { Details, PageHeader, Panel, StatusBadge } from '@/components/admin/ui';
import { INVOICE_STATUSES, PAYMENT_METHODS, labelOf } from '@/lib/crm/constants';
import { formatDate, formatDateTime, today } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { whatsappUrl } from '@/lib/crm/phone';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { balanceOf, getInvoice, invoiceItems, invoicePayments } from '@/server/invoices';
import { getBusinessSettings } from '@/server/settings';
import { changeInvoiceState, deleteInvoice } from '../actions';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requirePermission('finance');
  const id = parseId((await params).id);
  const invoice = id ? await getInvoice(id) : null;
  // Browsers suggest the title as the name of the PDF, so the CRM's name stays out of it.
  return { title: { absolute: invoice ? `Invoice ${invoice.number}` : 'Invoice' } };
}

export default async function InvoicePage({ params }: Props) {
  await requirePermission('finance');
  const id = parseId((await params).id);
  const invoice = id ? await getInvoice(id) : null;
  if (!invoice) notFound();

  const [items, payments, business] = await Promise.all([
    invoiceItems(invoice.id),
    invoicePayments(invoice.id),
    getBusinessSettings(),
  ]);

  const balance = balanceOf(invoice);
  const whatsapp =
    balance !== null &&
    whatsappUrl(
      invoice.client_phone,
      invoiceMessage({
        number: invoice.number,
        clientName: invoice.client_name,
        businessName: business.name,
        currency: invoice.currency,
        total: toCents(invoice.total),
        balance,
        dueDate: invoice.due_date,
        today: today(),
      })
    );

  let description: ReactNode;
  if (invoice.state === 'draft') {
    description = "A draft doesn't count in any total. Marking it as sent locks it, so that it can be paid.";
  } else if (invoice.state === 'void') {
    description = "A void invoice doesn't count in any total and can't be paid.";
  } else if (whatsapp) {
    description = "WhatsApp opens with the text ready, but the invoice can't be attached for you: save the PDF first and attach it in the chat.";
  } else {
    description = (
      <>
        To send it on WhatsApp,{' '}
        <Link href={`/admin/clients/${invoice.client_id}/edit`} className="crm-link">
          add a phone number with its country code
        </Link>{' '}
        to the client.
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={invoice.number}
        back={{ href: '/admin/finance/invoices', label: 'Invoices' }}
        badges={<StatusBadge options={INVOICE_STATUSES} value={invoice.status} />}
        description={description}
        actions={
          <>
            <PrintButton />
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noreferrer noopener" className="crm-btn-whatsapp">
                <MessageCircle aria-hidden className="h-4 w-4" />
                Send on WhatsApp
              </a>
            )}
            {invoice.state === 'draft' && (
              <>
                <ActionButton
                  action={deleteInvoice}
                  fields={{ id: invoice.id }}
                  variant="danger"
                  confirm={{
                    title: `Delete ${invoice.number}?`,
                    body: "The draft and its activity are gone for good, and its number won't be used again.",
                    confirmLabel: 'Delete draft',
                    danger: true,
                  }}
                >
                  Delete
                </ActionButton>
                <Link href={`/admin/finance/invoices/${invoice.id}/edit`} className="crm-btn-secondary">
                  Edit
                </Link>
                <ActionButton action={changeInvoiceState} fields={{ id: invoice.id, to: 'sent' }} variant="primary">
                  Mark as sent
                </ActionButton>
              </>
            )}
            {balance !== null && balance > 0 && (
              <Link href={`/admin/finance/payments/new?invoice=${invoice.id}`} className="crm-btn-primary">
                Record payment
              </Link>
            )}
          </>
        }
      />

      <div className="grid items-start gap-5 print:block xl:grid-cols-[minmax(0,1fr)_24rem]">
        <InvoiceSheet invoice={invoice} items={items} business={business} />

        <div className="crm-no-print min-w-0 space-y-5">
          <Panel title="Details">
            <Details
              rows={[
                [
                  'Client',
                  <Link key="client" href={`/admin/clients/${invoice.client_id}`} className="crm-link">
                    {invoice.client_name}
                  </Link>,
                ],
                [
                  'Project',
                  invoice.project_id ? (
                    <Link href={`/admin/projects/${invoice.project_id}`} className="crm-link">
                      {invoice.project_name}
                    </Link>
                  ) : null,
                ],
                ['Marked as sent', formatDateTime(invoice.sent_at)],
                ['Balance', balance === null ? null : formatMoney(balance, invoice.currency)],
              ]}
            />
          </Panel>

          {invoice.state === 'sent' && (
            <Panel title="Payments">
              {payments.length ? (
                <ul className="divide-y divide-white/[0.06]">
                  {payments.map((payment) => {
                    const amount = formatMoney(toCents(payment.amount), payment.currency);
                    return (
                      <li key={payment.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                        <div className="min-w-0 text-sm">
                          <p className="font-medium tabular-nums text-white">{amount}</p>
                          <p className="mt-0.5 break-words text-[13px] text-zinc-400">
                            {formatDate(payment.paid_on)}, {labelOf(PAYMENT_METHODS, payment.method)}
                            {payment.reference && (
                              <>
                                {', '}
                                <bdi>{payment.reference}</bdi>
                              </>
                            )}
                          </p>
                          {payment.notes && (
                            <p dir="auto" className="mt-0.5 whitespace-pre-line break-words text-start text-[13px] text-zinc-300">
                              {payment.notes}
                            </p>
                          )}
                        </div>
                        <DeletePayment id={payment.id} amount={amount} date={formatDate(payment.paid_on)} />
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-zinc-400">
                  {balance === 0 ? 'Nothing to pay: the total is zero.' : 'Nothing has been paid yet.'}
                </p>
              )}
            </Panel>
          )}

          {invoice.state === 'sent' && (
            <Panel title="Correct this invoice">
              {payments.length ? (
                <p className="text-sm text-zinc-300">
                  It has payments, so it can&apos;t go back to draft or be voided. Delete the payments first.
                </p>
              ) : (
                <>
                  <p className="mb-4 text-sm text-zinc-300">
                    Move it back to draft to change it, or void it if it should never have been sent. A void invoice stays in the list.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <ActionButton action={changeInvoiceState} fields={{ id: invoice.id, to: 'draft' }}>
                      Back to draft
                    </ActionButton>
                    <ActionButton
                      action={changeInvoiceState}
                      fields={{ id: invoice.id, to: 'void' }}
                      variant="danger"
                      confirm={{
                        title: `Void ${invoice.number}?`,
                        body: "It stays in the list, marked Void, but no longer counts and can't be paid. This can't be undone.",
                        confirmLabel: 'Void invoice',
                        danger: true,
                      }}
                    >
                      Void
                    </ActionButton>
                  </div>
                </>
              )}
            </Panel>
          )}

          <Timeline entity="invoice" entityId={invoice.id} />
        </div>
      </div>
    </>
  );
}
