'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { dueMoment } from '@/components/admin/tasks/due';
import { isTaskLinkKind, taskHome, type TaskLink } from '@/components/admin/tasks/task-links';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { PRIORITIES, TASK_STATUSES } from '@/lib/crm/constants';
import { runAction } from '@/server/action';
import { logActivity } from '@/server/activities';
import { requirePermission } from '@/server/auth/session';
import { db, transaction } from '@/server/db';
import { readForm } from '@/server/form';
import {
  getTask,
  insertTask,
  isActiveUser,
  setTaskDone,
  taskLink,
  taskLinkExists,
  updateTask,
  type TaskValues,
} from '@/server/tasks';

type Form = ReturnType<typeof readForm>;

const GONE = 'This task no longer exists.';

/** `link` is the kind of record (project, client, request) and `linkId` its id. Both are empty for a task on its own. */
async function readLink(f: Form): Promise<TaskLink | null> {
  const kind = f.raw('link');
  if (!kind) return null;
  if (!isTaskLinkKind(kind)) {
    f.fail('link', 'Choose what the task belongs to.');
    return null;
  }
  const id = f.id('linkId', kind, { required: true });
  if (!id) return null;
  const link = { kind, id };
  if (!(await taskLinkExists(link))) f.fail('linkId', `This ${kind} no longer exists.`);
  return link;
}

function readDue(f: Form): Date | null {
  const date = f.date('due', 'Due date');
  const time = f.raw('dueTime');
  if (!date) {
    if (time) f.fail('due', 'Choose a date as well, or clear the time.');
    return null;
  }
  const due = dueMoment(date, time);
  if (!due) f.fail('dueTime', 'Enter a valid time.');
  return due;
}

/** Reads the full form. `keepAssignee` is the current one, who stays allowed after their account is switched off. */
async function readTask(f: Form, keepAssignee: number | null = null): Promise<TaskValues> {
  const values: TaskValues = {
    title: f.text('title', 'Title', { required: true, max: 255 }),
    details: f.text('details', 'Details', { max: 5000 }),
    status: f.option('status', 'Status', TASK_STATUSES, 'todo'),
    priority: f.option('priority', 'Priority', PRIORITIES, 'normal'),
    dueAt: readDue(f),
    assignedTo: f.id('assignedTo', 'Person'),
    link: await readLink(f),
  };
  if (values.assignedTo && values.assignedTo !== keepAssignee && !(await isActiveUser(values.assignedTo))) {
    f.fail('assignedTo', 'Choose someone from the list.');
  }
  return values;
}

export async function createTask(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('tasks');
    const f = readForm(formData);
    const values = await readTask(f);
    if (f.invalid) return f.error();

    await insertTask(values, user.id);
    revalidatePath('/admin', 'layout');
    redirect(`${taskHome(values.link)}?flash=created`);
  });
}

export async function saveTask(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('tasks');
    const f = readForm(formData);
    const id = f.id('id', 'Task', { required: true });
    const task = id ? await getTask(id) : null;
    if (!task) return failure(GONE);

    const values = await readTask(f, task.assigned_to);
    if (f.invalid) return f.error();

    await updateTask(task.id, values);
    revalidatePath('/admin', 'layout');
    redirect(`${taskHome(values.link)}?flash=saved`);
  });
}

/** The one-line form above a list: a title, and a day if it has one. */
export async function quickAddTask(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('tasks');
    const f = readForm(formData);
    const title = f.text('title', 'Title', { required: true, max: 255 });
    const dueAt = readDue(f);
    const link = await readLink(f);
    if (f.invalid) {
      // The form is a single line without room for errors under the fields.
      const { fieldErrors = {} } = f.error();
      return failure(Object.values(fieldErrors)[0]);
    }

    // A project's tasks go to whoever runs the project, everything else to the person adding it.
    const lead =
      link?.kind === 'project'
        ? await db.row<{ id: number }>(
            'SELECT u.id FROM projects p JOIN users u ON u.id = p.assigned_to WHERE p.id = ? AND u.is_active = 1',
            [link.id]
          )
        : null;

    await insertTask(
      { title, details: null, status: 'todo', priority: 'normal', dueAt, assignedTo: lead?.id ?? user.id, link },
      user.id
    );
    revalidatePath('/admin', 'layout');
    return success('Task added.');
  });
}

export async function toggleTask(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('tasks');
    const f = readForm(formData);
    const id = f.id('id', 'Task', { required: true });
    const done = f.checkbox('done');
    if (!id) return failure(GONE);

    const found = await setTaskDone(id, done);
    revalidatePath('/admin', 'layout');
    if (!found) return failure(GONE);
    return success(done ? 'Task done.' : 'Task reopened.');
  });
}

/** With `leave`, goes back to the record the task belonged to: for the task's own page. */
export async function deleteTask(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('tasks');
    const f = readForm(formData);
    const id = f.id('id', 'Task', { required: true });
    const task = id ? await getTask(id) : null;
    const link = task && taskLink(task);

    if (task) {
      await transaction(async (tx) => {
        const { affectedRows } = await tx.run('DELETE FROM tasks WHERE id = ?', [task.id]);
        // Finished tasks stay visible on the record. A deleted one leaves no other trace.
        if (link && affectedRows) {
          await logActivity({ entity: link.kind, entityId: link.id, body: `Task deleted: ${task.title}`, userId: user.id }, tx);
        }
      });
    }

    revalidatePath('/admin', 'layout');
    if (f.checkbox('leave')) redirect(`${taskHome(link)}?flash=deleted`);
    return success('Task deleted.');
  });
}
