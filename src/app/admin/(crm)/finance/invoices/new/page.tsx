import type { Metadata } from 'next';
import { InvoiceEditor } from '@/components/admin/finance/InvoiceEditor';
import { PageHeader } from '@/components/admin/ui';
import { addDays, today } from '@/lib/crm/dates';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { clientChoices, projectChoices } from '@/server/lookups';
import { getBusinessSettings } from '@/server/settings';

export const metadata: Metadata = { title: 'New invoice' };

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission('finance');
  const params = await searchParams;
  const [clients, projects, business] = await Promise.all([clientChoices(), projectChoices(), getBusinessSettings()]);

  const asked = projects.find((p) => p.value === String(parseId(params.project)));
  const clientId = parseId(params.client) ?? asked?.clientId;
  const client = clients.find((c) => c.value === String(clientId));
  const project = client && asked && String(asked.clientId) === client.value ? asked : undefined;
  const back = project
    ? { href: `/admin/projects/${project.value}`, label: project.label }
    : client
      ? { href: `/admin/clients/${client.value}`, label: client.label }
      : { href: '/admin/finance/invoices', label: 'Invoices' };

  const issueDate = today();
  return (
    <>
      <PageHeader title="New invoice" back={back} />
      <InvoiceEditor
        values={{
          id: null,
          clientId: client?.value ?? '',
          projectId: project?.value ?? '',
          issueDate,
          dueDate: addDays(issueDate, business.paymentDays),
          currency: client?.currency ?? business.currency,
          lines: [],
          discount: '',
          taxRate: business.taxRate,
          notes: business.invoiceNotes,
        }}
        clients={clients}
        projects={projects}
        paymentDays={business.paymentDays}
        cancelHref={back.href}
      />
    </>
  );
}
