import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { AREAS, areaOf, requestHref } from '@/lib/crm/areas';
import { SERVICE_TYPES, labelOf, requestRef } from '@/lib/crm/constants';
import { toLocalInput } from '@/lib/crm/dates';
import { PRINT_FIELDS } from '@/lib/crm/print';
import { ConvertForm } from '@/components/admin/requests/ConvertForm';
import { PageHeader } from '@/components/admin/ui';
import { hasPermission } from '@/lib/crm/permissions';
import { requireUser } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { clientChoices } from '@/server/lookups';
import { parseExtra } from '@/server/notifications';
import { findMatchingClients, getRequest } from '@/server/requests';
import { readArea, type RecordParams } from '../../../area';

export async function generateMetadata({ params }: RecordParams): Promise<Metadata> {
  return { title: `Create client and ${AREAS[await readArea(params)].project.toLowerCase()}` };
}

const MATCH_HINT = {
  email: 'Suggested because the email address is the same.',
  phone: 'Suggested because the phone number is the same.',
};

export default async function ConvertRequestPage({ params }: RecordParams) {
  const user = await requireUser();
  const area = await readArea(params);
  const id = parseId((await params).id);
  if (!id) notFound();
  const request = await getRequest(id);
  if (!request) notFound();
  if (request.project_id) redirect(`/admin/projects/${request.project_id}`);
  const href = requestHref(request);
  if (request.status === 'lost') redirect(href);
  if (areaOf(request.type) !== area) redirect(`${href}/convert`);

  const [clients, matches] = await Promise.all([clientChoices(), request.client_id ? [] : findMatchingClients(request)]);
  const match = matches[0];
  const clientId = request.client_id ?? match?.id ?? null;
  const client = clients.find((c) => c.value === String(clientId));

  const service = request.type === 'other' ? 'Project' : labelOf(SERVICE_TYPES, request.type);
  const answers = parseExtra(request.extra);
  // A print order has fields of its own for some of them.
  const others = Object.entries(answers).filter(([label]) => area !== 'printing' || !PRINT_FIELDS.some((f) => f.label === label));
  // Without an estimate, the request's currency is only the default one.
  const currency = request.estimated_value === null && client ? client.currency : request.currency;

  return (
    <>
      <PageHeader
        back={{ href, label: `${requestRef(id)} ${request.name}` }}
        title={`Create client and ${AREAS[area].project.toLowerCase()}`}
        description="The request is marked as won and linked to both."
      />
      <ConvertForm
        area={area}
        requestId={id}
        requestHref={href}
        clients={clients}
        money={hasPermission(user, 'finance') ? { budget: request.estimated_value ?? '', currency } : null}
        defaults={{
          clientId: clientId ? String(clientId) : '',
          clientHint: match ? MATCH_HINT[match.reason] : undefined,
          clientName: request.name,
          clientCompany: request.company ?? '',
          clientEmail: request.email ?? '',
          clientPhone: request.phone ?? '',
          projectName: `${service} for ${request.company ?? request.name}`,
          type: request.type,
          deadline: request.is_24h ? toLocalInput(new Date(Date.now() + 24 * 3_600_000)) : '',
          deadlineHint: request.is_24h ? 'Cairo time. 24 hours from now.' : 'Cairo time.',
          description: [request.message, others.map(([label, value]) => `${label}: ${value}`).join('\n')].filter(Boolean).join('\n\n'),
          print: Object.fromEntries(PRINT_FIELDS.map((f) => [f.name, answers[f.label] ?? ''])),
        }}
      />
    </>
  );
}
