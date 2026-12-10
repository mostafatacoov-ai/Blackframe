import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ActionButton } from '@/components/admin/form';
import { dueInputs } from '@/components/admin/tasks/due';
import { TaskForm } from '@/components/admin/tasks/TaskForm';
import { taskHome } from '@/components/admin/tasks/task-links';
import { PageHeader } from '@/components/admin/ui';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { clientChoices, projectChoices } from '@/server/lookups';
import { assigneeChoices, getTask, requestChoices, taskLink } from '@/server/tasks';
import { deleteTask } from '../../actions';

export const metadata: Metadata = { title: 'Edit task' };

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission('tasks');
  const id = parseId((await params).id);
  const task = id ? await getTask(id) : null;
  if (!task) notFound();

  const [people, project, client, request] = await Promise.all([
    assigneeChoices(task.assigned_to, task.assignee_name),
    projectChoices(),
    clientChoices(),
    requestChoices(),
  ]);
  const link = taskLink(task);
  const due = dueInputs(task.due_at);

  return (
    <>
      <PageHeader
        title="Edit task"
        back={{ href: taskHome(link), label: link ? `Back to the ${link.kind}` : 'Tasks' }}
        actions={
          <ActionButton
            action={deleteTask}
            fields={{ id: task.id, leave: 1 }}
            variant="danger"
            confirm={{ title: 'Delete this task?', body: <bdi>{task.title}</bdi>, confirmLabel: 'Delete task', danger: true }}
          >
            Delete
          </ActionButton>
        }
      />
      <TaskForm
        values={{
          id: task.id,
          title: task.title,
          details: task.details ?? '',
          dueDate: due.date,
          dueTime: due.time,
          priority: task.priority,
          status: task.status,
          assignedTo: task.assigned_to ? String(task.assigned_to) : '',
          link,
        }}
        people={people}
        records={{ project, client, request }}
      />
    </>
  );
}
