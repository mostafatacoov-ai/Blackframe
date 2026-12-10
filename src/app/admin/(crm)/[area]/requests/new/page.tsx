import type { Metadata } from 'next';
import { AREAS } from '@/lib/crm/areas';
import { RequestForm } from '@/components/admin/requests/RequestForm';
import { PageHeader } from '@/components/admin/ui';
import { requireUser } from '@/server/auth/session';
import { clientChoices, userChoices } from '@/server/lookups';
import { getBusinessSettings } from '@/server/settings';
import { createRequest } from '../../../requests/actions';
import { readArea, type AreaParams } from '../../area';

export async function generateMetadata({ params }: AreaParams): Promise<Metadata> {
  return { title: `Add ${AREAS[await readArea(params)].request.toLowerCase()}` };
}

export default async function NewRequestPage({ params }: AreaParams) {
  await requireUser();
  const area = await readArea(params);
  const path = `/admin/${area}/requests`;
  const [clients, users, settings] = await Promise.all([clientChoices(), userChoices(), getBusinessSettings()]);
  return (
    <>
      <PageHeader
        back={{ href: path, label: AREAS[area].requests }}
        title={`Add ${AREAS[area].request.toLowerCase()}`}
        description="For requests that reached you outside the website."
      />
      <RequestForm
        area={area}
        action={createRequest}
        clients={clients}
        users={users}
        currency={settings.currency}
        cancelHref={path}
      />
    </>
  );
}
