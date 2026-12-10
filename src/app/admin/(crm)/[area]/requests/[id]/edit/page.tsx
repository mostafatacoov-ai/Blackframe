import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { AREAS, areaOf, requestHref } from '@/lib/crm/areas';
import { requestRef } from '@/lib/crm/constants';
import { RequestForm } from '@/components/admin/requests/RequestForm';
import { PageHeader } from '@/components/admin/ui';
import { requireUser } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { clientChoices } from '@/server/lookups';
import { parseExtra } from '@/server/notifications';
import { getRequest } from '@/server/requests';
import { updateRequest } from '../../../../requests/actions';
import { readArea, type RecordParams } from '../../../area';

export const metadata: Metadata = { title: 'Edit request' };

export default async function EditRequestPage({ params }: RecordParams) {
  await requireUser();
  const area = await readArea(params);
  const id = parseId((await params).id);
  if (!id) notFound();
  const [request, clients] = await Promise.all([getRequest(id), clientChoices()]);
  if (!request) notFound();

  const href = requestHref(request);
  if (areaOf(request.type) !== area) redirect(`${href}/edit`);

  return (
    <>
      <PageHeader back={{ href, label: requestRef(id) }} title={`Edit ${AREAS[area].request.toLowerCase()}`} />
      <RequestForm
        area={area}
        action={updateRequest}
        request={request}
        answers={parseExtra(request.extra)}
        clients={clients}
        users={[]}
        currency={request.currency}
        cancelHref={href}
      />
    </>
  );
}
