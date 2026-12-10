'use client';

import Link from '@/components/admin/Link';
import { useState } from 'react';
import { createTask, saveTask } from '@/app/admin/(crm)/tasks/actions';
import { PRIORITIES, TASK_STATUSES, type Priority, type TaskStatus } from '@/lib/crm/constants';
import type { Choice } from '@/server/lookups';
import { ActionForm, Combobox, Field, Input, Select, SubmitButton, Textarea } from '../form';
import { Panel } from '../ui';
import { isTaskLinkKind, TASK_LINK_KINDS, taskHome, type TaskLink, type TaskLinkKind } from './task-links';

export interface TaskFormValues {
  /** Null for a new task. */
  id: number | null;
  title: string;
  details: string;
  dueDate: string;
  dueTime: string;
  priority: Priority;
  status: TaskStatus;
  assignedTo: string;
  link: TaskLink | null;
}

export function TaskForm({
  values,
  people,
  records,
}: {
  values: TaskFormValues;
  people: Choice[];
  /** What a task can belong to. */
  records: Record<TaskLinkKind, Choice[]>;
}) {
  const [kind, setKind] = useState<TaskLinkKind | ''>(values.link?.kind ?? '');

  return (
    <ActionForm action={values.id ? saveTask : createTask} className="max-w-3xl space-y-5">
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <Panel title="Task">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="title" label="Title" required className="sm:col-span-2">
            <Input name="title" defaultValue={values.title} maxLength={255} />
          </Field>
          <Field name="details" label="Details" className="sm:col-span-2">
            <Textarea name="details" defaultValue={values.details} />
          </Field>
          <Field name="due" label="Due date">
            <Input type="date" name="due" dir="ltr" defaultValue={values.dueDate} />
          </Field>
          <Field name="dueTime" label="Time" hint="Leave empty if any time that day is fine.">
            <Input type="time" name="dueTime" dir="ltr" defaultValue={values.dueTime} />
          </Field>
          <Field name="assignedTo" label="Assigned to">
            <Select name="assignedTo" options={people} placeholder="Nobody yet" defaultValue={values.assignedTo} />
          </Field>
          <Field name="priority" label="Priority">
            <Select name="priority" options={PRIORITIES} defaultValue={values.priority} />
          </Field>
          <Field name="status" label="Status">
            <Select name="status" options={TASK_STATUSES} defaultValue={values.status} />
          </Field>
        </div>
      </Panel>

      <Panel title="Belongs to" description="The task also shows up on the page of the record you choose.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="link" label="Kind of record">
            <Select
              name="link"
              options={TASK_LINK_KINDS}
              placeholder="Nothing"
              value={kind}
              onChange={(e) => setKind(isTaskLinkKind(e.target.value) ? e.target.value : '')}
            />
          </Field>
          {kind && (
            <Field name="linkId" label={{ project: 'Project', client: 'Client', request: 'Request' }[kind]} required>
              <Combobox
                key={kind}
                name="linkId"
                options={records[kind]}
                defaultValue={values.link?.kind === kind ? String(values.link.id) : ''}
              />
            </Field>
          )}
        </div>
      </Panel>

      <div className="flex justify-end gap-2">
        <Link href={taskHome(values.link)} className="crm-btn-ghost">
          Cancel
        </Link>
        <SubmitButton>{values.id ? 'Save changes' : 'Add task'}</SubmitButton>
      </div>
    </ActionForm>
  );
}
