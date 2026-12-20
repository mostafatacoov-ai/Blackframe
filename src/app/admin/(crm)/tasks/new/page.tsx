import type { Metadata } from 'next';
import { TaskForm } from '@/components/admin/tasks/TaskForm';
import { taskHome, TASK_LINK_KINDS, type TaskLink } from '@/components/admin/tasks/task-links';
import { PageHeader } from '@/components/admin/ui';
import type { Area } from '@/lib/crm/areas';
import { hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { clientChoices, projectChoices } from '@/server/lookups';
import { assigneeChoices, requestChoices, taskLinkExists } from '@/server/tasks';

export const metadata: Metadata = { title: 'New task' };

export default async function NewTaskPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission('tasks');
  const params = await searchParams;
  const allowedAreas: Area[] = [
    ...(hasPermission(user, 'web') ? (['web'] as const) : []),
    ...(hasPermission(user, 'printing') ? (['printing'] as const) : []),
  ];
  const canClients = hasPermission(user, 'clients');

  // ?project=, ?client= or ?request=
  let link: TaskLink | null = null;
  for (const { value: kind } of TASK_LINK_KINDS) {
    const id = parseId(params[kind]);
    if (!link && id) link = { kind, id };
  }
  if (link && !(await taskLinkExists(link))) link = null;

  const [people, project, client, request] = await Promise.all([
    assigneeChoices(),
    projectChoices(allowedAreas),
    canClients ? clientChoices() : Promise.resolve([]),
    requestChoices(allowedAreas),
  ]);

  return (
    <>
      <PageHeader title="New task" back={{ href: taskHome(link), label: link ? `Back to the ${link.kind}` : 'Tasks' }} />
      <TaskForm
        values={{
          id: null,
          title: '',
          details: '',
          dueDate: '',
          dueTime: '',
          priority: 'normal',
          status: 'todo',
          assignedTo: String(user.id),
          link,
        }}
        people={people}
        records={{ project, client, request }}
      />
    </>
  );
}
