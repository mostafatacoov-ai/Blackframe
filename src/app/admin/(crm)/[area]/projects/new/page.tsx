import type { Metadata } from 'next';
import { ProjectForm } from '@/components/admin/projects/ProjectForm';
import { PageHeader } from '@/components/admin/ui';
import { AREAS, servicesIn } from '@/lib/crm/areas';
import { EMPTY_TICKET } from '@/lib/crm/print';
import { hasPermission } from '@/lib/crm/permissions';
import { requireUser } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { clientChoices } from '@/server/lookups';
import { getBusinessSettings } from '@/server/settings';
import { assigneeChoices } from '@/server/tasks';
import { readArea, type AreaParams } from '../../area';

export async function generateMetadata({ params }: AreaParams): Promise<Metadata> {
  return { title: `New ${AREAS[await readArea(params)].project.toLowerCase()}` };
}

export default async function NewProjectPage({
  params,
  searchParams,
}: AreaParams & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const area = await readArea(params);
  const clientId = parseId((await searchParams).client);
  const [clients, people, business] = await Promise.all([clientChoices(), assigneeChoices(), getBusinessSettings()]);
  const client = clients.find((c) => c.value === String(clientId));
  const back = client ? `/admin/clients/${client.value}` : `/admin/${area}/projects`;

  return (
    <>
      <PageHeader title={`New ${AREAS[area].project.toLowerCase()}`} back={{ href: back, label: client?.label ?? AREAS[area].projects }} />
      <ProjectForm
        area={area}
        values={{
          id: null,
          clientId: client?.value ?? '',
          name: '',
          type: servicesIn(area)[0].value,
          status: 'planning',
          priority: 'normal',
          is24h: false,
          startDate: '',
          deadline: '',
          assignedTo: '',
          url: '',
          description: '',
          print: EMPTY_TICKET,
        }}
        money={hasPermission(user, 'finance') ? { budget: '', currency: client?.currency ?? business.currency } : null}
        clients={clients}
        people={people}
        cancelHref={back}
      />
    </>
  );
}
