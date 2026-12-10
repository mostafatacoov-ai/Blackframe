import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ActionButton } from '@/components/admin/form';
import { ProjectForm } from '@/components/admin/projects/ProjectForm';
import { PageHeader, Panel } from '@/components/admin/ui';
import { AREAS, areaOf, projectHref } from '@/lib/crm/areas';
import { toLocalInput } from '@/lib/crm/dates';
import { hasPermission } from '@/lib/crm/permissions';
import { requireUser } from '@/server/auth/session';
import { describeCounts } from '@/server/clients';
import { parseId } from '@/server/form';
import { clientChoices } from '@/server/lookups';
import { getProject, projectMoneyRecords } from '@/server/projects';
import { assigneeChoices } from '@/server/tasks';
import { deleteProject } from '../../../../projects/actions';
import { readArea, type RecordParams } from '../../../area';

export async function generateMetadata({ params }: RecordParams): Promise<Metadata> {
  return { title: `Edit ${AREAS[await readArea(params)].project.toLowerCase()}` };
}

export default async function EditProjectPage({ params }: RecordParams) {
  const user = await requireUser();
  const area = await readArea(params);
  const one = AREAS[area].project.toLowerCase();
  const isOwner = user.role === 'owner';
  const canFinance = hasPermission(user, 'finance');
  const id = parseId((await params).id);
  const project = id ? await getProject(id, canFinance) : null;
  if (!project) notFound();
  const page = projectHref(project);
  if (areaOf(project.type) !== area) redirect(`${page}/edit`);

  const [clients, people, records] = await Promise.all([
    clientChoices(),
    assigneeChoices(project.assigned_to, project.assignee_name),
    isOwner ? projectMoneyRecords(project.id).then(describeCounts) : null,
  ]);

  return (
    <>
      <PageHeader title={`Edit ${one}`} back={{ href: page, label: project.name }} />
      <ProjectForm
        area={area}
        values={{
          id: project.id,
          clientId: String(project.client_id),
          name: project.name,
          type: project.type,
          status: project.status,
          priority: project.priority,
          is24h: project.is_24h === 1,
          startDate: project.start_date ?? '',
          deadline: toLocalInput(project.deadline_at),
          assignedTo: project.assigned_to ? String(project.assigned_to) : '',
          url: project.url ?? '',
          description: project.description ?? '',
          print: project,
        }}
        money={canFinance ? { budget: project.budget ?? '', currency: project.currency } : null}
        clients={clients}
        people={people}
        cancelHref={page}
      />

      {records !== null && (
        <Panel title={`Delete ${one}`} className="mt-10 max-w-3xl">
          {records ? (
            <p className="text-sm text-zinc-300">
              This {one} has {records}, which would lose their link to it, so it can&apos;t be deleted. Set the status to Cancelled
              instead.
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-md text-sm text-zinc-300">
                Removes the {one} with its tasks and activity. The client and the original request stay.
              </p>
              <ActionButton
                action={deleteProject}
                fields={{ id: project.id }}
                variant="danger"
                confirm={{
                  title: `Delete this ${one}?`,
                  body: (
                    <>
                      <bdi>{project.name}</bdi>, with its tasks and activity, will be gone for good.
                    </>
                  ),
                  confirmLabel: `Delete ${one}`,
                  danger: true,
                }}
              >
                Delete {one}
              </ActionButton>
            </div>
          )}
        </Panel>
      )}
    </>
  );
}
