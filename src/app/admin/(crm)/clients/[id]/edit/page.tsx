import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ClientForm } from '@/components/admin/clients/ClientForm';
import { ActionButton } from '@/components/admin/form';
import { PageHeader, Panel } from '@/components/admin/ui';
import { requirePermission } from '@/server/auth/session';
import { clientDependants, describeCounts, getClient } from '@/server/clients';
import { parseId } from '@/server/form';
import { deleteClient } from '../../actions';

export const metadata: Metadata = { title: 'Edit client' };

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission('clients');
  const id = parseId((await params).id);
  const client = id ? await getClient(id) : null;
  if (!client) notFound();
  const dependants = user.role === 'owner' ? describeCounts(await clientDependants(client.id)) : null;

  return (
    <>
      <PageHeader title="Edit client" back={{ href: `/admin/clients/${client.id}`, label: client.name }} />
      <ClientForm client={client} defaultCurrency={client.currency} />

      {dependants !== null && (
        <Panel title="Delete client" className="mt-10 max-w-3xl">
          {dependants ? (
            <p className="text-sm text-zinc-300">
              This client has {dependants}, so it can&apos;t be deleted. Set the status to Inactive instead: the records
              stay and the client is out of your way.
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-md text-sm text-zinc-300">
                Removes the client with its tasks and activity. Their requests stay, without a client.
              </p>
              <ActionButton
                action={deleteClient}
                fields={{ id: client.id }}
                variant="danger"
                confirm={{
                  title: 'Delete this client?',
                  body: (
                    <>
                      <bdi>{client.name}</bdi>, with its tasks and activity, will be gone for good.
                    </>
                  ),
                  confirmLabel: 'Delete client',
                  danger: true,
                }}
              >
                Delete client
              </ActionButton>
            </div>
          )}
        </Panel>
      )}
    </>
  );
}
