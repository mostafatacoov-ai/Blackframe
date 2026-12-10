import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { ClientPaymentForm, InvoicePaymentForm } from '@/components/admin/finance/PaymentForm';
import { Details, Notice, PageHeader, Panel } from '@/components/admin/ui';
import { formatDate, today } from '@/lib/crm/dates';
import { formatMoney, toCents, toDecimal } from '@/lib/crm/money';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { balanceOf, getInvoice, type Invoice } from '@/server/invoices';
import { clientChoices, projectChoices } from '@/server/lookups';
import { payableInvoices } from '@/server/payments';
import { getBusinessSettings } from '@/server/settings';

export const metadata: Metadata = { title: 'Record payment' };

export default async function NewPaymentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission('finance');
  const params = await searchParams;

  // An invoice that can't be found must not turn into a payment without one.
  if (params.invoice !== undefined) {
    const invoiceId = parseId(params.invoice);
    const invoice = invoiceId ? await getInvoice(invoiceId) : null;
    return invoice ? (
      <ForInvoice invoice={invoice} />
    ) : (
      <>
        <PageHeader title="Record payment" back={{ href: '/admin/finance/invoices', label: 'Invoices' }} />
        <Notice tone="warning" title="This invoice no longer exists">
          Go back to the invoices and choose another one.
        </Notice>
      </>
    );
  }

  const [clients, projects, invoices, business] = await Promise.all([
    clientChoices(),
    projectChoices(),
    payableInvoices(),
    getBusinessSettings(),
  ]);
  const asked = projects.find((p) => p.value === String(parseId(params.project)));
  const clientId = parseId(params.client) ?? asked?.clientId;
  const client = clients.find((c) => c.value === String(clientId));
  const project = client && asked && String(asked.clientId) === client.value ? asked : undefined;
  const back = project
    ? { href: `/admin/projects/${project.value}`, label: project.label }
    : client
      ? { href: `/admin/clients/${client.value}`, label: client.label }
      : { href: '/admin/finance/payments', label: 'Payments' };

  return (
    <>
      <PageHeader title="Record payment" description="For money without an invoice, such as a deposit." back={back} />
      <ClientPaymentForm
        clientId={client?.value ?? ''}
        projectId={project?.value ?? ''}
        currency={client?.currency ?? business.currency}
        clients={clients}
        projects={projects}
        invoices={invoices}
        today={today()}
        cancelHref={back.href}
      />
    </>
  );
}

function ForInvoice({ invoice }: { invoice: Invoice }) {
  const href = `/admin/finance/invoices/${invoice.id}`;
  const balance = balanceOf(invoice);
  const money = (cents: number) => formatMoney(cents, invoice.currency);

  if (!balance) {
    const reason = {
      draft: 'It is still a draft. Mark it as sent first.',
      void: 'It is void.',
      sent: 'Nothing is left to pay on it.',
    }[invoice.state];
    return (
      <>
        <PageHeader title="Record payment" back={{ href, label: invoice.number }} />
        <Notice
          tone="warning"
          title={`${invoice.number} can't be paid`}
          action={
            <Link href={href} className="crm-btn-secondary">
              Open the invoice
            </Link>
          }
        >
          {reason}
        </Notice>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Record payment" back={{ href, label: invoice.number }} />
      <div className="mb-5 max-w-3xl">
        <Panel title="For this invoice">
          <Details
            rows={[
              ['Invoice', invoice.number],
              ['Client', invoice.client_name],
              ['Project', invoice.project_name],
              ['Due', formatDate(invoice.due_date)],
              ['Total', money(toCents(invoice.total))],
              ['Already paid', toCents(invoice.paid) ? money(toCents(invoice.paid)) : null],
              ['Left to pay', <strong key="balance">{money(balance)}</strong>],
            ]}
          />
        </Panel>
      </div>
      <InvoicePaymentForm
        invoiceId={invoice.id}
        currency={invoice.currency}
        balance={toDecimal(balance)}
        today={today()}
        cancelHref={href}
      />
    </>
  );
}
