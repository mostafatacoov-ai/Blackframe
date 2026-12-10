// A task can belong to one project, client or request. Used by the server and by forms.

export type TaskLinkKind = 'project' | 'client' | 'request';

export interface TaskLink {
  kind: TaskLinkKind;
  id: number;
}

export const TASK_LINK_KINDS: { value: TaskLinkKind; label: string }[] = [
  { value: 'project', label: 'A project' },
  { value: 'client', label: 'A client' },
  { value: 'request', label: 'A request' },
];

export const isTaskLinkKind = (value: string): value is TaskLinkKind => TASK_LINK_KINDS.some((k) => k.value === value);

/** The record a task belongs to, or the task list when it stands alone. */
export const taskHome = (link: TaskLink | null) => (link ? `/admin/${link.kind}s/${link.id}` : '/admin/tasks');
