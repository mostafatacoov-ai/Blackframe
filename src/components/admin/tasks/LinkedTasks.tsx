import Link from '@/components/admin/Link';
import { tasksOf } from '@/server/tasks';
import { Panel } from '../ui';
import { QuickAdd } from './QuickAdd';
import type { TaskLink } from './task-links';
import { TaskList } from './TaskList';

/** The task checklist of a project or client. */
export async function LinkedTasks({ link }: { link: TaskLink }) {
  const { open, done } = await tasksOf(link);
  const now = new Date();
  const total = open.length + done.length;

  return (
    <Panel
      title="Tasks"
      description={total ? `${done.length} of ${total} done` : undefined}
      actions={
        <Link href={`/admin/tasks/new?${link.kind}=${link.id}`} className="crm-btn-ghost">
          Add with details
        </Link>
      }
      flush
    >
      <QuickAdd link={link} />
      {open.length > 0 && (
        <div className="border-t border-[color:var(--crm-line)]">
          <TaskList tasks={open} now={now} label="Open tasks" />
        </div>
      )}
      {done.length > 0 && (
        <details open={done.length <= 10} className="border-t border-[color:var(--crm-line)]">
          <summary className="cursor-pointer px-4 py-3 text-[13px] font-medium text-zinc-300 hover:text-white sm:px-5">
            Done ({done.length})
          </summary>
          <TaskList tasks={done} now={now} label="Finished tasks" />
        </details>
      )}
    </Panel>
  );
}
