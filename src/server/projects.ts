import 'server-only';
import { cache } from 'react';
import { areaOf, servicesIn, statusesIn, type Area } from '@/lib/crm/areas';
import {
  OPEN_PROJECT_STATUSES,
  isOneOf,
  labelOf,
  type Currency,
  type Priority,
  type ProjectStatus,
  type ServiceType,
} from '@/lib/crm/constants';
import type { IsoDate } from '@/lib/crm/dates';
import { PRINT_FIELDS, type PrintTicket } from '@/lib/crm/print';
import { logActivity } from './activities';
import { areaSql } from './areas';
import { db, like, type Db } from './db';
import { parseId, type readForm } from './form';

/** The fields of the project form, as stored. Status is separate: see setProjectStatus. Print orders are projects too. */
export interface ProjectValues extends PrintTicket {
  client_id: number;
  name: string;
  type: ServiceType;
  priority: Priority;
  is_24h: number;
  description: string | null;
  url: string | null;
  start_date: IsoDate | null;
  deadline_at: Date | null;
  assigned_to: number | null;
  /** Owners only. */
  budget: string | null;
  currency: Currency;
}

const COLUMNS = [
  'client_id',
  'name',
  'type',
  'priority',
  'is_24h',
  'description',
  'url',
  'start_date',
  'deadline_at',
  'assigned_to',
  'budget',
  'currency',
  ...PRINT_FIELDS.map((f) => f.name),
] as const satisfies readonly (keyof ProjectValues)[];

export interface Project extends ProjectValues {
  id: number;
  status: ProjectStatus;
  completed_at: Date | null;
  created_at: Date;
  client_name: string;
  client_company: string | null;
  assignee_name: string | null;
  tasks_total: number;
  tasks_done: number;
}

const FROM_SQL = `FROM projects p
  JOIN clients c ON c.id = p.client_id
  LEFT JOIN users u ON u.id = p.assigned_to`;

/** Without `withMoney` the budget never leaves the database. */
const selectSql = (withMoney: boolean) => `SELECT p.id, p.status, p.completed_at, p.created_at,
  ${COLUMNS.map((column) => (column === 'budget' && !withMoney ? 'NULL AS budget' : `p.${column}`)).join(', ')},
  c.name AS client_name, c.company AS client_company, u.name AS assignee_name,
  (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS tasks_total,
  (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'done') AS tasks_done
  ${FROM_SQL}`;

export const getProject = cache((id: number, withMoney: boolean) =>
  db.row<Project>(`${selectSql(withMoney)} WHERE p.id = ?`, [id])
);

/* ---------------------------------------------------------------- List */

export interface ProjectFilter {
  q: string;
  /** Null for both. */
  area: Area | null;
  status: 'open' | 'all' | ProjectStatus;
  type: ServiceType | null;
  clientId: number | null;
}

/** From the query string of the list page and of its CSV export. */
export const projectFilter = (params: Record<string, string | string[] | undefined>, area: Area): ProjectFilter => ({
  area,
  q: typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '',
  status: params.status === 'all' || isOneOf(statusesIn(area), params.status) ? params.status : 'open',
  type: isOneOf(servicesIn(area), params.type) ? params.type : null,
  clientId: parseId(params.client),
});

type ListFilter = Partial<Omit<ProjectFilter, 'status'>>;

function filterSql({ q, area, type, clientId }: ListFilter) {
  const where = ['1 = 1'];
  const params: (string | number)[] = [];
  if (q) {
    const columns = ['p.name', 'p.url', 'c.name', 'c.company'];
    const matches = columns.map((column) => `${column} LIKE ?`);
    params.push(...columns.map(() => like(q)));
    const reference = /^p-?0*([1-9]\d{0,8})$/i.exec(q);
    if (reference) {
      matches.push('p.id = ?');
      params.push(Number(reference[1]));
    }
    where.push(`(${matches.join(' OR ')})`);
  }
  if (area) where.push(areaSql('p.type', area));
  if (type) {
    where.push('p.type = ?');
    params.push(type);
  }
  if (clientId) {
    where.push('p.client_id = ?');
    params.push(clientId);
  }
  return { sql: where.join(' AND '), params };
}

export async function projectCounts(filter: ListFilter): Promise<Record<ProjectFilter['status'], number>> {
  const { sql, params } = filterSql(filter);
  const rows = await db.rows<{ status: ProjectStatus; n: number }>(
    `SELECT p.status, COUNT(*) AS n ${FROM_SQL} WHERE ${sql} GROUP BY p.status`,
    params
  );
  const counts = { open: 0, all: 0, planning: 0, in_progress: 0, curing: 0, review: 0, ready: 0, on_hold: 0, completed: 0, cancelled: 0 };
  for (const { status, n } of rows) {
    counts[status] = n;
    counts.all += n;
    if (OPEN_PROJECT_STATUSES.includes(status)) counts.open += n;
  }
  return counts;
}

// Open projects: 24-hour and urgent ones, then the nearest deadline, those without a deadline last.
// Closed projects follow, the latest first.
const CLOSED = "p.status IN ('completed', 'cancelled')";
const ORDER_SQL = `${CLOSED},
  CASE WHEN ${CLOSED} THEN 0 WHEN p.is_24h = 1 OR p.priority = 'urgent' THEN 0 ELSE 1 END,
  CASE WHEN ${CLOSED} OR p.deadline_at IS NOT NULL THEN 0 ELSE 1 END,
  CASE WHEN ${CLOSED} THEN NULL ELSE p.deadline_at END,
  COALESCE(p.completed_at, p.updated_at) DESC, p.id DESC`;

/** Everything that matches when `page` is left out. */
export function listProjects(
  { status = 'all', ...filter }: Partial<ProjectFilter>,
  options: { withMoney: boolean; page?: { limit: number; offset: number } }
): Promise<Project[]> {
  const { sql, params } = filterSql(filter);
  const { withMoney, page } = options;
  const statuses = status === 'open' ? OPEN_PROJECT_STATUSES : status === 'all' ? null : [status];
  return db.rows<Project>(
    `${selectSql(withMoney)} WHERE ${sql}${statuses ? ' AND p.status IN (?)' : ''}
     ORDER BY ${ORDER_SQL}${page ? ' LIMIT ? OFFSET ?' : ''}`,
    [...params, ...(statuses ? [statuses] : []), ...(page ? [page.limit, page.offset] : [])]
  );
}

/* ---------------------------------------------------------------- Linked records */

/** The request or requests a project came from. */
export const originRequests = (projectId: number) =>
  db.rows<{ id: number; name: string; type: ServiceType }>(
    'SELECT r.id, r.name, r.type FROM requests r WHERE r.project_id = ? ORDER BY r.id',
    [projectId]
  );

/** Money records that point to a project. They would silently lose it if the project were deleted. */
export async function projectMoneyRecords(
  id: number,
  on: Db = db
): Promise<{ invoices: number; payments: number; expenses: number }> {
  const row = await on.row<{ invoices: number; payments: number; expenses: number }>(
    `SELECT (SELECT COUNT(*) FROM invoices i WHERE i.project_id = ?) AS invoices,
       (SELECT COUNT(*) FROM payments y WHERE y.project_id = ?) AS payments,
       (SELECT COUNT(*) FROM expenses e WHERE e.project_id = ?) AS expenses`,
    [id, id, id]
  );
  return row ?? { invoices: 0, payments: 0, expenses: 0 };
}

/* ---------------------------------------------------------------- Writing */

/** The print fields of a form. */
export const readTicket = (f: ReturnType<typeof readForm>) =>
  Object.fromEntries(PRINT_FIELDS.map(({ name, label, max }) => [name, f.text(name, label, { max })])) as PrintTicket;

/** Reads a project inside a transaction and holds it until the end. */
export const lockProject = (id: number, tx: Db) =>
  tx.row<ProjectValues & { id: number; status: ProjectStatus }>(
    `SELECT p.id, p.status, ${COLUMNS.map((column) => `p.${column}`).join(', ')} FROM projects p WHERE p.id = ? FOR UPDATE`,
    [id]
  );

export async function insertProject(values: ProjectValues, status: ProjectStatus, userId: number, tx: Db): Promise<number> {
  const now = new Date();
  const { insertId } = await tx.run(
    `INSERT INTO projects (${COLUMNS.join(', ')}, status, completed_at, created_by, created_at, updated_at)
     VALUES (${COLUMNS.map(() => '?').join(', ')}, ?, ?, ?, ?, ?)`,
    [...COLUMNS.map((column) => values[column]), status, status === 'completed' ? now : null, userId, now, now]
  );
  return insertId;
}

export const updateProject = (id: number, values: ProjectValues, tx: Db) =>
  tx.run(`UPDATE projects SET ${COLUMNS.map((column) => `${column} = ?`).join(', ')} WHERE id = ?`, [
    ...COLUMNS.map((column) => values[column]),
    id,
  ]);

/**
 * The only way a project's status changes after it was created. Keeps completed_at in step and
 * writes it to the activity log. Returns the project's service, or null when the project no longer
 * exists or never has that status.
 */
export async function setProjectStatus(id: number, status: ProjectStatus, userId: number, tx: Db): Promise<ServiceType | null> {
  const before = await tx.row<{ status: ProjectStatus; type: ServiceType }>(
    'SELECT p.status, p.type FROM projects p WHERE p.id = ? FOR UPDATE',
    [id]
  );
  if (!before) return null;
  const statuses = statusesIn(areaOf(before.type));
  if (!isOneOf(statuses, status)) return null;
  if (before.status === status) return before.type;

  await tx.run('UPDATE projects SET status = ?, completed_at = ? WHERE id = ?', [
    status,
    status === 'completed' ? new Date() : null,
    id,
  ]);
  const name = (value: ProjectStatus) => labelOf(statuses, value);
  await logActivity(
    { entity: 'project', entityId: id, body: `Status changed from ${name(before.status)} to ${name(status)}`, userId },
    tx
  );
  return before.type;
}
