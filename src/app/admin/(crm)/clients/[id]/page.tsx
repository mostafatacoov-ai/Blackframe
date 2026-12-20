import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { notFound } from 'next/navigation';
import { ClientMoney } from '@/components/admin/clients/ClientMoney';
import { ContactActions, mailtoUrl } from '@/components/admin/clients/ContactActions';
import { WebLink } from '@/components/admin/clients/WebLink';
import { ProjectTable } from '@/components/admin/projects/ProjectTable';
import { LinkedTasks } from '@/components/admin/tasks/LinkedTasks';
import { Timeline } from '@/components/admin/Timeline';
import { Badge, Details, EmptyState, PageHeader, Panel, StatusBadge, TableScroll } from '@/components/admin/ui';
import { areaOf, requestHref } from '@/lib/crm/areas';
import { CLIENT_STATUSES, REQUEST_SOURCES, REQUEST_STATUSES, SERVICE_TYPES, labelOf, requestRef } from '@/lib/crm/constants';
import { formatDate, today } from '@/lib/crm/dates';
import { internationalDigits, telUrl } from '@/lib/crm/phone';
import { hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { clientRequests, getClient } from '@/server/clients';
import { parseId } from '@/server/form';
import { listProjects } from '@/server/projects';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requirePermission('clients');
  const id = parseId((await params).id);
  const client = id ? await getClient(id) : null;
  return { title: client?.name ?? 'Client' };
}

export default async function ClientPage({ params }: Props) {
  const user = await requirePermission('clients');
  const isOwner = hasPermission(user, 'finance');
  const id = parseId((await params).id);
  const client = id ? await getClient(id) : null;
  if (!client) notFound();

  const canWeb = hasPermission(user, 'web');
  const canPrinting = hasPermission(user, 'printing');
  const canTasks = hasPermission(user, 'tasks');

  const [allProjects, allRequests] = await Promise.all([
    canWeb || canPrinting ? listProjects({ clientId: client.id }, { withMoney: isOwner }) : Promise.resolve([]),
    canWeb || canPrinting ? clientRequests(client.id) : Promise.resolve([]),
  ]);
  const projects = allProjects.filter((project) => hasPermission(user, areaOf(project.type)));
  const requests = allRequests.filter((request) => hasPermission(user, areaOf(request.type)));

  return (
    <>
      <PageHeader
        title={client.name}
        back={{ href: '/admin/clients', label: 'Clients' }}
        badges={<StatusBadge options={CLIENT_STATUSES} value={client.status} />}
        description={client.company && <bdi>{client.company}</bdi>}
        actions={
          <>
            <ContactActions phone={client.phone} email={client.email} />
            <Link href={`/admin/clients/${client.id}/edit`} className="crm-btn-secondary">
              Edit
            </Link>
          </>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-5">
          {(canWeb || canPrinting) && (
            <Panel
              title="Projects and print orders"
              actions={
                <>
                  {canPrinting && (
                    <Link href={`/admin/printing/projects/new?client=${client.id}`} className="crm-btn-ghost">
                      New print order
                    </Link>
                  )}
                  {canWeb && (
                    <Link href={`/admin/web/projects/new?client=${client.id}`} className="crm-btn-secondary">
                      New project
                    </Link>
                  )}
                </>
              }
              flush
            >
              {projects.length ? (
                <ProjectTable projects={projects} now={new Date()} area={null} showBudget={isOwner} />
              ) : (
                <EmptyState title="No projects yet">Start one when the work is agreed.</EmptyState>
              )}
            </Panel>
          )}

          {isOwner && <ClientMoney clientId={client.id} />}

          {canTasks && <LinkedTasks link={{ kind: 'client', id: client.id }} />}

          {requests.length > 0 && (
            <Panel title="Requests" flush>
              <TableScroll label="Requests">
                <table className="crm-table">
                  <thead>
                    <tr>
                      <th scope="col">Request</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="hidden sm:table-cell">
                        Received
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((request) => (
                      <tr key={request.id}>
                        <td>
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <Link
                              href={requestHref(request)}
                              className="font-medium text-white underline-offset-4 hover:underline"
                            >
                              {requestRef(request.id)} · {labelOf(SERVICE_TYPES, request.type)}
                            </Link>
                            {request.is_24h === 1 && <Badge tone="accent">24-hour</Badge>}
                          </span>
                        </td>
                        <td>
                          <StatusBadge options={REQUEST_STATUSES} value={request.status} />
                        </td>
                        <td className="hidden whitespace-nowrap sm:table-cell">{formatDate(today(request.created_at))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableScroll>
            </Panel>
          )}
        </div>

        <div className="min-w-0 space-y-5">
          <Panel title="Contact details">
            <Details
              rows={[
                [
                  'Phone',
                  client.phone && (
                    <>
                      <a href={telUrl(client.phone)} dir="ltr" className="crm-link tabular-nums">
                        {client.phone}
                      </a>
                      {!internationalDigits(client.phone) && (
                        <span className="mt-1 block text-[13px] text-zinc-400">Add the country code to use WhatsApp.</span>
                      )}
                    </>
                  ),
                ],
                [
                  'Email',
                  client.email && (
                    <a href={mailtoUrl(client.email)} dir="ltr" className="crm-link break-all">
                      {client.email}
                    </a>
                  ),
                ],
                ['Website', client.website && <WebLink url={client.website} />],
                ['Address', client.address && <span className="whitespace-pre-line">{client.address}</span>],
                ['City', client.city],
                ['Country', client.country],
                ['Tax number', client.tax_number],
                ['Found us through', client.source && labelOf(REQUEST_SOURCES, client.source)],
                ['Currency', client.currency],
                ['Added', formatDate(today(client.created_at))],
              ]}
            />
          </Panel>

          {client.notes && (
            <Panel title="Notes">
              <p dir="auto" className="whitespace-pre-wrap break-words text-start text-sm text-zinc-200">
                {client.notes}
              </p>
            </Panel>
          )}

          <Timeline entity="client" entityId={client.id} />
        </div>
      </div>
    </>
  );
}
