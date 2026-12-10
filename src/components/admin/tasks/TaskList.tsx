import { formatDateTime } from '@/lib/crm/dates';
import { taskLink, type Task } from '@/server/tasks';
import { describeDue } from './due';
import { taskHome, type TaskLinkKind } from './task-links';
import { TaskRow, type TaskView } from './TaskRow';

const KIND_LABELS: Record<TaskLinkKind, string> = { project: 'Project', client: 'Client', request: 'Request' };

function toView(task: Task, now: Date, showLink: boolean): TaskView {
  const link = showLink ? taskLink(task) : null;
  return {
    id: task.id,
    title: task.title,
    details: task.details,
    priority: task.priority,
    doing: task.status === 'doing',
    done: task.status === 'done',
    due: task.due_at && describeDue(task.due_at, now),
    finished: task.completed_at && `Done ${formatDateTime(task.completed_at)}`,
    assignee: task.assignee_name,
    belongsTo: link && {
      kind: KIND_LABELS[link.kind],
      href: taskHome(link),
      name: task.project_name ?? task.client_name ?? task.request_name ?? '',
    },
  };
}

/** Tasks with a tick box, used by the task page and by the records that have tasks. */
export function TaskList({
  tasks,
  now,
  showLink = false,
  label,
}: {
  tasks: Task[];
  now: Date;
  /** Name the project, client or request of each task. */
  showLink?: boolean;
  label: string;
}) {
  return (
    <ul aria-label={label} className="divide-y divide-white/[0.05]">
      {tasks.map((task) => (
        <TaskRow key={task.id} task={toView(task, now, showLink)} />
      ))}
    </ul>
  );
}
