import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { notFound } from 'next/navigation';
import { InvoiceEditor } from '@/components/admin/finance/InvoiceEditor';
import { trimDecimal } from '@/components/admin/finance/invoice-figures';
import { Notice, PageHeader } from '@/components/admin/ui';
import { toCents } from '@/lib/crm/money';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { getInvoice, invoiceItems } from '@/server/invoices';
import { clientChoices, projectChoices } from '@/server/lookups';
import { getBusinessSettings } from '@/server/settings';

export const metadata: Metadata = { title: 'Edit invoice' };

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission('finance');
  const id = parseId((await params).id);
  const invoice = id ? await getInvoice(id) : null;
  if (!invoice) notFound();

  const href = `/admin/finance/invoices/${invoice.id}`;
  const header = <PageHeader title={`Edit ${invoice.number}`} back={{ href, label: invoice.number }} />;
  if (invoice.state !== 'draft') {
    return (
      <>
        {header}
        <Notice
          tone="warning"
          title="This invoice can't be changed"
          action={
            <Link href={href} className="crm-btn-secondary">
              Open the invoice
            </Link>
          }
        >
          {invoice.state === 'void' ? 'It is void.' : 'It was marked as sent. Move it back to draft first.'}
        </Notice>
      </>
    );
  }

  const [items, clients, projects, business] = await Promise.all([
    invoiceItems(invoice.id),
    clientChoices(),
    projectChoices(),
    getBusinessSettings(),
  ]);

  return (
    <>
      {header}
      <InvoiceEditor
        values={{
          id: invoice.id,
          clientId: String(invoice.client_id),
          projectId: invoice.project_id ? String(invoice.project_id) : '',
          issueDate: invoice.issue_date,
          dueDate: invoice.due_date ?? '',
          currency: invoice.currency,
          lines: items.map((item) => ({
            description: item.description,
            quantity: trimDecimal(item.quantity),
            price: item.unit_price,
          })),
          discount: toCents(invoice.discount) ? invoice.discount : '',
          taxRate: trimDecimal(invoice.tax_rate),
          notes: invoice.notes ?? '',
        }}
        clients={clients}
        projects={projects}
        paymentDays={business.paymentDays}
        cancelHref={href}
      />
    </>
  );
}
