import 'server-only';
import { areaOf, type Area } from '@/lib/crm/areas';
import { requestRef, SERVICE_TYPES, labelOf, type Priority, type ServiceType, type TaskStatus } from '@/lib/crm/constants';
import { addDays, startOfDay, today } from '@/lib/crm/dates';
import type { TaskLink, TaskLinkKind } from '@/components/admin/tasks/task-links';
import { db, like, type Db } from './db';
import { exists, userChoices, type Choice } from './lookups';

export interface Task {
  id: number;
  title: string;
  details: string | null;
  status: TaskStatus;
  priority: Priority;
  due_at: Date | null;
  completed_at: Date | null;
  project_id: number | null;
  project_name: string | null;
  client_id: number | null;
  client_name: string | null;
  request_id: number | null;
  request_name: string | null;
  assigned_to: number | null;
  assignee_name: string | null;
}

const FROM_SQL = `FROM tasks t
  LEFT JOIN projects p ON p.id = t.project_id
  LEFT JOIN clients c ON c.id = t.client_id
  LEFT JOIN requests r ON r.id = t.request_id
  LEFT JOIN users u ON u.id = t.assigned_to`;

const SELECT_SQL = `SELECT t.id, t.title, t.details, t.status, t.priority, t.due_at, t.completed_at,
  t.project_id, p.name AS project_name, t.client_id, c.name AS client_name, t.request_id, r.name AS request_name,
  t.assigned_to, u.name AS assignee_name
  ${FROM_SQL}`;

const OPEN_ORDER = "t.due_at IS NULL, t.due_at, FIELD(t.priority, 'urgent', 'high', 'normal', 'low'), t.id";

export const getTask = (id: number) => db.row<Task>(`${SELECT_SQL} WHERE t.id = ?`, [id]);

/** Tasks that belong to one record: open ones by due date, then the finished ones, latest first. */
export async function tasksOf(link: TaskLink): Promise<{ open: Task[]; done: Task[] }> {
  const rows = await db.rows<Task>(
    `${SELECT_SQL} WHERE t.${LINKS[link.kind].column} = ? ORDER BY ${OPEN_ORDER}`,
    [link.id]
  );
  const finished = (task: Task) => task.completed_at?.getTime() ?? 0;
  return {
    open: rows.filter((t) => t.status !== 'done'),
    done: rows.filter((t) => t.status === 'done').sort((a, b) => finished(b) - finished(a)),
  };
}

/* ---------------------------------------------------------------- The task page */

export interface TaskFilter {
  q: string;
  view: 'open' | 'done';
  who: 'me' | 'all';
}

export type TaskGroup = 'overdue' | 'today' | 'upcoming' | 'undated';

/** Where "today" starts and ends, as moments. */
const dayBounds = (now: Date) => {
  const date = today(now);
  return { start: startOfDay(date), end: startOfDay(addDays(date, 1)) };
};

export function taskGroup(due: Date | null, now: Date): TaskGroup {
  if (!due) return 'undated';
  const { start, end } = dayBounds(now);
  return due < start ? 'overdue' : due < end ? 'today' : 'upcoming';
}

function filterSql(filter: TaskFilter, userId: number) {
  const where = ['1 = 1'];
  const params: (string | number)[] = [];
  if (filter.who === 'me') {
    where.push('t.assigned_to = ?');
    params.push(userId);
  }
  if (filter.q) {
    const columns = ['t.title', 't.details', 'p.name', 'c.name', 'r.name'];
    where.push(`(${columns.map((column) => `${column} LIKE ?`).join(' OR ')})`);
    params.push(...columns.map(() => like(filter.q)));
  }
  return { sql: where.join(' AND '), params };
}

export async function taskCounts(filter: TaskFilter, userId: number, now: Date) {
  const { start, end } = dayBounds(now);
  const { sql, params } = filterSql(filter, userId);
  const row = await db.row<Record<TaskGroup | 'done', string | null>>(
    `SELECT SUM(t.status = 'done') AS done,
       SUM(t.status <> 'done' AND t.due_at < ?) AS overdue,
       SUM(t.status <> 'done' AND t.due_at >= ? AND t.due_at < ?) AS today,
       SUM(t.status <> 'done' AND t.due_at >= ?) AS upcoming,
       SUM(t.status <> 'done' AND t.due_at IS NULL) AS undated
     ${FROM_SQL} WHERE ${sql}`,
    [start, start, end, end, ...params]
  );
  const n = (key: TaskGroup | 'done') => Number(row?.[key] ?? 0);
  const groups = { overdue: n('overdue'), today: n('today'), upcoming: n('upcoming'), undated: n('undated') };
  return { groups, open: groups.overdue + groups.today + groups.upcoming + groups.undated, done: n('done') };
}

export function listTasks(filter: TaskFilter, userId: number, limit: number, offset: number): Promise<Task[]> {
  const { sql, params } = filterSql(filter, userId);
  const done = filter.view === 'done';
  return db.rows<Task>(
    `${SELECT_SQL} WHERE t.status ${done ? '=' : '<>'} 'done' AND ${sql}
     ORDER BY ${done ? 't.completed_at DESC, t.id DESC' : OPEN_ORDER} LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
}

/* ---------------------------------------------------------------- What a task belongs to */

const LINKS = {
  project: { column: 'project_id', table: 'projects' },
  client: { column: 'client_id', table: 'clients' },
  request: { column: 'request_id', table: 'requests' },
} as const satisfies Record<TaskLinkKind, { column: string; table: string }>;

export const taskLinkExists = (link: TaskLink, on: Db = db) => exists(LINKS[link.kind].table, link.id, on);

export function taskLink(task: Pick<Task, 'project_id' | 'client_id' | 'request_id'>): TaskLink | null {
  if (task.project_id) return { kind: 'project', id: task.project_id };
  if (task.client_id) return { kind: 'client', id: task.client_id };
  if (task.request_id) return { kind: 'request', id: task.request_id };
  return null;
}

export async function requestChoices(areas?: Area[]): Promise<Choice[]> {
  if (areas && areas.length === 0) return [];
  const rows = await db.rows<{ id: number; name: string; type: ServiceType }>(
    'SELECT r.id, r.name, r.type FROM requests r ORDER BY r.id DESC LIMIT 2000'
  );
  const filtered = areas ? rows.filter((r) => areas.includes(areaOf(r.type))) : rows;
  return filtered.map((r) => ({
    value: String(r.id),
    label: r.name,
    hint: `${requestRef(r.id)} · ${labelOf(SERVICE_TYPES, r.type)}`,
  }));
}

/* ---------------------------------------------------------------- Who does it */

/** Active people, plus the current assignee when their account is switched off, so that saving a form keeps them. */
export async function assigneeChoices(currentId: number | null = null, currentName: string | null = null): Promise<Choice[]> {
  const choices = await userChoices();
  if (currentId && !choices.some((c) => c.value === String(currentId))) {
    choices.push({ value: String(currentId), label: `${currentName ?? 'Former member'} (inactive)` });
  }
  return choices;
}

export const isActiveUser = async (id: number, on: Db = db): Promise<boolean> =>
  (await on.row('SELECT id FROM users WHERE id = ? AND is_active = 1', [id])) !== null;

/* ---------------------------------------------------------------- Writing */

export interface TaskValues {
  title: string;
  details: string | null;
  status: TaskStatus;
  priority: Priority;
  dueAt: Date | null;
  assignedTo: number | null;
  link: TaskLink | null;
}

const linkColumns = (link: TaskLink | null) => [
  link?.kind === 'project' ? link.id : null,
  link?.kind === 'client' ? link.id : null,
  link?.kind === 'request' ? link.id : null,
];

export async function insertTask(values: TaskValues, userId: number): Promise<number> {
  const now = new Date();
  const { insertId } = await db.run(
    `INSERT INTO tasks (title, details, status, priority, due_at, completed_at, project_id, client_id, request_id,
       assigned_to, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      values.title,
      values.details,
      values.status,
      values.priority,
      values.dueAt,
      values.status === 'done' ? now : null,
      ...linkColumns(values.link),
      values.assignedTo,
      userId,
      now,
      now,
    ]
  );
  return insertId;
}

export async function updateTask(id: number, values: TaskValues): Promise<void> {
  // A task that was already done keeps the moment it was finished.
  await db.run(
    `UPDATE tasks SET title = ?, details = ?, status = ?, priority = ?, due_at = ?,
       completed_at = CASE WHEN ? = 'done' THEN COALESCE(completed_at, ?) ELSE NULL END,
       project_id = ?, client_id = ?, request_id = ?, assigned_to = ?
     WHERE id = ?`,
    [
      values.title,
      values.details,
      values.status,
      values.priority,
      values.dueAt,
      values.status,
      new Date(),
      ...linkColumns(values.link),
      values.assignedTo,
      id,
    ]
  );
}

/** Ticks or unticks a task. False when it no longer exists. */
export async function setTaskDone(id: number, done: boolean): Promise<boolean> {
  // The status condition keeps the first completion time when two people tick the same task.
  const { affectedRows } = done
    ? await db.run("UPDATE tasks SET status = 'done', completed_at = ? WHERE id = ? AND status <> 'done'", [new Date(), id])
    : await db.run("UPDATE tasks SET status = 'todo', completed_at = NULL WHERE id = ? AND status = 'done'", [id]);
  return affectedRows > 0 || (await db.row('SELECT id FROM tasks WHERE id = ?', [id])) !== null;
}
