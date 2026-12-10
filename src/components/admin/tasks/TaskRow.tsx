'use client';

import Link from '@/components/admin/Link';
import { useOptimistic, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteTask, toggleTask } from '@/app/admin/(crm)/tasks/actions';
import { PRIORITIES, type Priority } from '@/lib/crm/constants';
import { cn } from '@/lib/cn';
import { ActionButton } from '../form';
import { Badge, StatusBadge } from '../ui';
import { useQuickAction } from './useQuickAction';

/** One task, with everything that depends on the clock already put into words by the server. */
export interface TaskView {
  id: number;
  title: string;
  details: string | null;
  priority: Priority;
  doing: boolean;
  done: boolean;
  due: { text: string; overdue: boolean } | null;
  finished: string | null;
  assignee: string | null;
  belongsTo: { kind: string; href: string; name: string } | null;
}

export function TaskRow({ task }: { task: TaskView }) {
  const [done, setDone] = useOptimistic(task.done);
  const [, startTransition] = useTransition();
  const toggle = useQuickAction(toggleTask);

  return (
    <li className="flex items-start gap-1 px-2 py-1.5 sm:px-3">
      <label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center">
        <input
          type="checkbox"
          checked={done}
          onChange={(event) => {
            const next = event.target.checked;
            startTransition(async () => {
              setDone(next);
              await toggle({ id: task.id, done: next ? 1 : 0 });
            });
          }}
          className="h-[18px] w-[18px] cursor-pointer accent-amber-500"
        />
        <span className="sr-only">
          Done: <bdi>{task.title}</bdi>
        </span>
      </label>

      <div className="min-w-0 flex-1 py-2">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <Link
            href={`/admin/tasks/${task.id}/edit`}
            dir="auto"
            className={cn(
              'min-w-0 break-words font-medium underline-offset-4 hover:underline',
              done ? 'text-zinc-400 line-through' : 'text-zinc-100'
            )}
          >
            {task.title}
          </Link>
          {!done && (task.priority === 'high' || task.priority === 'urgent') && (
            <StatusBadge options={PRIORITIES} value={task.priority} />
          )}
          {!done && task.doing && <Badge tone="info">In progress</Badge>}
        </p>
        {task.details && !done && (
          <p dir="auto" className="mt-0.5 line-clamp-1 text-start text-[13px] text-zinc-400">
            {task.details}
          </p>
        )}
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-zinc-400">
          {done
            ? task.finished && <span>{task.finished}</span>
            : task.due && <span className={task.due.overdue ? 'text-rose-300' : 'text-zinc-300'}>{task.due.text}</span>}
          {task.belongsTo && (
            <span className="min-w-0 break-words">
              {task.belongsTo.kind}:{' '}
              <Link href={task.belongsTo.href} className="text-zinc-300 underline-offset-4 hover:text-white hover:underline">
                <bdi>{task.belongsTo.name}</bdi>
              </Link>
            </span>
          )}
          <span>{task.assignee ? <bdi>{task.assignee}</bdi> : 'Unassigned'}</span>
        </p>
      </div>

      <ActionButton
        action={deleteTask}
        fields={{ id: task.id }}
        variant="icon"
        aria-label={`Delete task: ${task.title}`}
        title="Delete"
        confirm={{
          title: 'Delete this task?',
          body: <bdi>{task.title}</bdi>,
          confirmLabel: 'Delete task',
          danger: true,
        }}
      >
        <Trash2 aria-hidden className="h-4 w-4" />
      </ActionButton>
    </li>
  );
}
