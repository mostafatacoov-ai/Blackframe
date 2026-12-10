import 'server-only';
import { AREAS, areaOf, servicesIn, type Area } from '@/lib/crm/areas';
import {
  OPEN_REQUEST_STATUSES,
  REQUEST_SOURCES,
  REQUEST_STATUSES,
  isOneOf,
  labelOf,
  projectRef,
  requestRef,
  type Currency,
  type Priority,
  type RequestSource,
  type RequestStatus,
  type ServiceType,
  type TaskStatus,
} from '@/lib/crm/constants';
import { addDays, startOfDay, today } from '@/lib/crm/dates';
import { addTo, normaliseDigits, toCents, type MoneyByCurrency } from '@/lib/crm/money';
import { internationalDigits, phoneSearchDigits } from '@/lib/crm/phone';
import type { PrintTicket } from '@/lib/crm/print';
import { logActivity } from './activities';
import { areaSql } from './areas';
import { db, like, transaction, type Db, type SqlParam } from './db';
import { insertProject } from './projects';

export interface RequestRow {
  id: number;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  type: ServiceType;
  source: RequestSource;
  is_24h: number;
  status: RequestStatus;
  priority: Priority;
  message: string | null;
  /** JSON text: read it with parseExtra(). */
  extra: string | null;
  locale: 'en' | 'ar' | null;
  estimated_value: string | null;
  currency: Currency;
  lost_reason: string | null;
  follow_up_at: Date | null;
  first_contacted_at: Date | null;
  closed_at: Date | null;
  assigned_to: number | null;
  client_id: number | null;
  project_id: number | null;
  created_by: number | null;
  created_at: Date;
  updated_at: Date;
}

export const isOpenStatus = (status: RequestStatus) => OPEN_REQUEST_STATUSES.includes(status);

/* ---------------------------------------------------------------- Filters */

export type RequestTab = 'open' | RequestStatus | 'all';

export interface RequestFilters {
  /** Null for both. */
  area: Area | null;
  status: RequestTab;
  q: string;
  type: ServiceType | null;
  source: RequestSource | null;
  only24h: boolean;
}

export type RawQuery = Record<string, string | string[] | undefined>;

export function readRequestFilters(query: RawQuery, area: Area): RequestFilters {
  const text = (name: string) => {
    const value = query[name];
    return typeof value === 'string' ? value.trim() : '';
  };
  const [status, type, source] = [text('status'), text('type'), text('source')];
  return {
    area,
    status: status === 'all' || isOneOf(REQUEST_STATUSES, status) ? status : 'open',
    q: text('q').slice(0, 100),
    type: isOneOf(servicesIn(area), type) ? type : null,
    source: isOneOf(REQUEST_SOURCES, source) ? source : null,
    only24h: text('h24') === '1',
  };
}

/** The same filters as query string values, for withQuery(). The area is in the path. */
export const requestQuery = (filters: RequestFilters) => ({
  status: filters.status === 'open' ? null : filters.status,
  q: filters.q,
  type: filters.type,
  source: filters.source,
  h24: filters.only24h ? 1 : null,
});

const OPEN_SQL = OPEN_REQUEST_STATUSES.map((s) => `'${s}'`).join(', ');
/** Open 24-hour requests come before everything else. */
const URGENT_FIRST = `(r.is_24h = 1 AND r.status IN (${OPEN_SQL})) DESC`;

const digitsOf = (column: 'r.phone' | 'c.phone') => `REGEXP_REPLACE(${column}, '[^0-9]', '')`;

/** Everything except the status. */
function filterSql(filters: RequestFilters): { sql: string; params: SqlParam[] } {
  const where = ['1 = 1'];
  const params: SqlParam[] = [];
  if (filters.area) where.push(areaSql('r.type', filters.area));
  if (filters.type) {
    where.push('r.type = ?');
    params.push(filters.type);
  }
  if (filters.source) {
    where.push('r.source = ?');
    params.push(filters.source);
  }
  if (filters.only24h) where.push('r.is_24h = 1');
  if (filters.q) {
    const term = like(filters.q);
    const any = ['r.name LIKE ?', 'r.company LIKE ?', 'r.email LIKE ?', 'r.phone LIKE ?', 'r.message LIKE ?'];
    params.push(term, term, term, term, term);

    const plain = normaliseDigits(filters.q);
    // "R-0042", "r42" or just "42".
    const reference = /^(?:r\s?-?\s?)?0*([1-9]\d{0,9})$/i.exec(plain);
    if (reference) {
      any.push('r.id = ?');
      params.push(Number(reference[1]));
    }
    const digits = phoneSearchDigits(filters.q);
    if (digits) {
      any.push(`${digitsOf('r.phone')} LIKE ?`);
      params.push(`%${digits}%`);
    }
    where.push(`(${any.join(' OR ')})`);
  }
  return { sql: where.join(' AND '), params };
}

function withStatus(filters: RequestFilters): { sql: string; params: SqlParam[] } {
  const { sql, params } = filterSql(filters);
  if (filters.status === 'all') return { sql, params };
  return filters.status === 'open'
    ? { sql: `${sql} AND r.status IN (?)`, params: [...params, OPEN_REQUEST_STATUSES] }
    : { sql: `${sql} AND r.status = ?`, params: [...params, filters.status] };
}

/* ---------------------------------------------------------------- List, board and export */

export interface RequestListRow {
  id: number;
  name: string;
  company: string | null;
  type: ServiceType;
  source: RequestSource;
  is_24h: number;
  status: RequestStatus;
  estimated_value: string | null;
  currency: Currency;
  /** JSON text: read it with parseExtra(). */
  extra: string | null;
  follow_up_at: Date | null;
  project_id: number | null;
  created_at: Date;
}

const LIST_COLUMNS = `r.id, r.name, r.company, r.type, r.source, r.is_24h, r.status, r.estimated_value, r.currency,
  r.extra, r.follow_up_at, r.project_id, r.created_at`;

export const listRequests = (filters: RequestFilters, page: number, pageSize: number) => {
  const { sql, params } = withStatus(filters);
  return db.rows<RequestListRow>(
    `SELECT ${LIST_COLUMNS} FROM requests r WHERE ${sql}
     ORDER BY ${URGENT_FIRST}, r.created_at DESC, r.id DESC LIMIT ? OFFSET ?`,
    [...params, pageSize, (page - 1) * pageSize]
  );
};

/** How many requests each status tab holds with the other filters applied. */
export async function countRequests(filters: RequestFilters): Promise<Record<RequestTab, number>> {
  const { sql, params } = filterSql(filters);
  const rows = await db.rows<{ status: RequestStatus; n: number }>(
    `SELECT r.status, COUNT(*) AS n FROM requests r WHERE ${sql} GROUP BY r.status`,
    params
  );
  const counts: Record<RequestTab, number> = { open: 0, all: 0, new: 0, contacted: 0, qualified: 0, proposal: 0, won: 0, lost: 0 };
  for (const row of rows) {
    const n = Number(row.n);
    counts[row.status] = n;
    counts.all += n;
    if (isOpenStatus(row.status)) counts.open += n;
  }
  return counts;
}

/** Won and lost requests leave the board after this many days. */
export const BOARD_CLOSED_DAYS = 30;
const BOARD_OPEN_LIMIT = 50;
const BOARD_CLOSED_LIMIT = 15;

export interface BoardData {
  status: RequestStatus;
  /** Newest first, up to a limit. `count` and `totals` cover the whole column. */
  rows: RequestListRow[];
  count: number;
  totals: MoneyByCurrency;
}

export async function requestBoard(filters: RequestFilters): Promise<BoardData[]> {
  const filter = filterSql(filters);
  const where = `${filter.sql} AND (r.status IN (${OPEN_SQL}) OR r.closed_at >= ?)`;
  const params = [...filter.params, startOfDay(addDays(today(), -BOARD_CLOSED_DAYS))];

  const [rows, sums] = await Promise.all([
    db.rows<RequestListRow>(
      `SELECT t.* FROM (
         SELECT ${LIST_COLUMNS}, ROW_NUMBER() OVER (
           PARTITION BY r.status ORDER BY ${URGENT_FIRST}, COALESCE(r.closed_at, r.created_at) DESC, r.id DESC
         ) AS place
         FROM requests r WHERE ${where}
       ) t
       WHERE t.place <= CASE WHEN t.status IN (${OPEN_SQL}) THEN ? ELSE ? END
       ORDER BY t.place`,
      [...params, BOARD_OPEN_LIMIT, BOARD_CLOSED_LIMIT]
    ),
    db.rows<{ status: RequestStatus; currency: Currency; n: number; total: string | null }>(
      `SELECT r.status, r.currency, COUNT(*) AS n, SUM(r.estimated_value) AS total
       FROM requests r WHERE ${where} GROUP BY r.status, r.currency`,
      params
    ),
  ]);

  return REQUEST_STATUSES.map(({ value: status }) => {
    const own = sums.filter((s) => s.status === status);
    return {
      status,
      rows: rows.filter((r) => r.status === status),
      count: own.reduce((sum, s) => sum + Number(s.n), 0),
      totals: own.reduce<MoneyByCurrency>((sum, s) => addTo(sum, s.currency, toCents(s.total)), {}),
    };
  });
}

export type RequestExportRow = RequestRow & {
  client_name: string | null;
  project_name: string | null;
  project_type: ServiceType | null;
  assignee_name: string | null;
};

const DETAIL_SQL = `SELECT r.*, c.name AS client_name, p.name AS project_name, p.type AS project_type,
    u.name AS assignee_name, cb.name AS creator_name
  FROM requests r
  LEFT JOIN clients c ON c.id = r.client_id
  LEFT JOIN projects p ON p.id = r.project_id
  LEFT JOIN users u ON u.id = r.assigned_to
  LEFT JOIN users cb ON cb.id = r.created_by`;

export const requestExport = (filters: RequestFilters) => {
  const { sql, params } = withStatus(filters);
  return db.rows<RequestExportRow>(`${DETAIL_SQL} WHERE ${sql} ORDER BY r.created_at DESC, r.id DESC`, params);
};

/* ---------------------------------------------------------------- One request */

export type RequestDetail = RequestExportRow & { creator_name: string | null };

export const getRequest = (id: number) => db.row<RequestDetail>(`${DETAIL_SQL} WHERE r.id = ?`, [id]);

export interface RequestTask {
  id: number;
  title: string;
  status: TaskStatus;
  due_at: Date | null;
  assignee_name: string | null;
}

export const requestTasks = (requestId: number) =>
  db.rows<RequestTask>(
    `SELECT t.id, t.title, t.status, t.due_at, u.name AS assignee_name
     FROM tasks t LEFT JOIN users u ON u.id = t.assigned_to
     WHERE t.request_id = ? ORDER BY t.status = 'done', t.due_at IS NULL, t.due_at, t.id`,
    [requestId]
  );

export interface ClientMatch {
  id: number;
  name: string;
  company: string | null;
  currency: Currency;
  /** What the client and the request have in common. */
  reason: 'email' | 'phone';
}

/** The same number typed as "010...", "+20 10..." or "0020 10..." gives the same key. */
const phoneKey = (phone: string | null) =>
  phone ? (internationalDigits(phone) ?? normaliseDigits(phone).replace(/\D/g, '')) : '';

/** Clients with the same email address or phone number as a request. */
export async function findMatchingClients(contact: { email: string | null; phone: string | null }): Promise<ClientMatch[]> {
  const email = contact.email?.toLowerCase() ?? '';
  const key = phoneKey(contact.phone);
  const where: string[] = [];
  const params: SqlParam[] = [];
  if (email) {
    where.push('c.email = ?');
    params.push(email);
  }
  if (key.length >= 6) {
    // The last digits narrow it down; the full numbers are compared below.
    where.push(`${digitsOf('c.phone')} LIKE ?`);
    params.push(`%${key.slice(-7)}`);
  }
  if (!where.length) return [];

  const rows = await db.rows<Omit<ClientMatch, 'reason'> & { email: string | null; phone: string | null }>(
    `SELECT c.id, c.name, c.company, c.currency, c.email, c.phone FROM clients c WHERE ${where.join(' OR ')} ORDER BY c.id LIMIT 50`,
    params
  );
  return rows
    .flatMap(({ email: clientEmail, phone, ...client }): ClientMatch[] => {
      if (email && clientEmail?.toLowerCase() === email) return [{ ...client, reason: 'email' }];
      if (key.length >= 6 && phoneKey(phone) === key) return [{ ...client, reason: 'phone' }];
      return [];
    })
    .slice(0, 5);
}

/* ---------------------------------------------------------------- Status */

export type StatusChange =
  | { outcome: 'changed' | 'unchanged' | 'missing' }
  /** Someone else moved it since the page was loaded. */
  | { outcome: 'conflict'; current: RequestStatus };

/**
 * The only place a request's status changes, so that the dates and the timeline always follow.
 * `from` is the status the person was looking at: when it is out of date, nothing changes.
 */
export async function changeRequestStatus(
  tx: Db,
  change: { id: number; to: RequestStatus; from?: RequestStatus; lostReason?: string | null; userId: number }
): Promise<StatusChange> {
  const { id, to, from, userId } = change;
  const row = await tx.row<{ status: RequestStatus; first_contacted_at: Date | null }>(
    'SELECT r.status, r.first_contacted_at FROM requests r WHERE r.id = ? FOR UPDATE',
    [id]
  );
  if (!row) return { outcome: 'missing' };
  if (row.status === to) return { outcome: 'unchanged' };
  if (from && row.status !== from) return { outcome: 'conflict', current: row.status };

  const now = new Date();
  const lostReason = to === 'lost' ? (change.lostReason ?? null) : null;
  await tx.run('UPDATE requests SET status = ?, first_contacted_at = ?, closed_at = ?, lost_reason = ? WHERE id = ?', [
    to,
    // Closing a request nobody answered doesn't count as contact.
    row.first_contacted_at ?? (to === 'new' || to === 'lost' ? null : now),
    isOpenStatus(to) ? null : now,
    lostReason,
    id,
  ]);
  const label = (status: RequestStatus) => labelOf(REQUEST_STATUSES, status);
  await logActivity(
    {
      entity: 'request',
      entityId: id,
      body: `Status changed from ${label(row.status)} to ${label(to)}${lostReason ? `\nReason: ${lostReason}` : ''}`,
      userId,
    },
    tx
  );
  return { outcome: 'changed' };
}

/* ---------------------------------------------------------------- Request -> client and project */

interface NewClient {
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
}

export interface Conversion {
  requestId: number;
  userId: number;
  client: { id: number } | NewClient;
  project: {
    name: string;
    type: ServiceType;
    deadline: Date | null;
    description: string | null;
    /** Empty for anything but a print order. */
    print: PrintTicket;
    /** Null when a team member converts: only owners set budgets. */
    money: { budget: string | null; currency: Currency } | null;
  };
}

export type ConversionResult =
  | { outcome: 'converted'; projectId: number; type: ServiceType }
  | { outcome: 'already'; projectId: number }
  | { outcome: 'refused'; reason: 'missing' | 'lost' | 'no-client' };

/** Creates the project, and the client when it is a new one, and closes the request as won. All or nothing. */
export const convertRequest = ({ requestId, userId, client, project }: Conversion): Promise<ConversionResult> =>
  transaction(async (tx): Promise<ConversionResult> => {
    // Locked until the end, so a second conversion waits here and then finds the project.
    const request = await tx.row<RequestRow>('SELECT r.* FROM requests r WHERE r.id = ? FOR UPDATE', [requestId]);
    if (!request) return { outcome: 'refused', reason: 'missing' };
    if (request.project_id) return { outcome: 'already', projectId: request.project_id };
    if (request.status === 'lost') return { outcome: 'refused', reason: 'lost' };

    const owner =
      'id' in client
        ? await tx.row<{ id: number; name: string; currency: Currency }>(
            'SELECT c.id, c.name, c.currency FROM clients c WHERE c.id = ? FOR UPDATE',
            [client.id]
          )
        : client;
    if (!owner) return { outcome: 'refused', reason: 'no-client' };

    const ref = requestRef(requestId);
    const now = new Date();
    // Without an estimate, the request's currency is only the default one.
    const currency =
      project.money?.currency ?? (request.estimated_value === null && 'id' in owner ? owner.currency : request.currency);

    let clientId: number;
    if ('id' in owner) {
      clientId = owner.id;
    } else {
      const inserted = await tx.run(
        `INSERT INTO clients (name, company, email, phone, status, source, currency, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'active', ?, ?, ?, ?, ?)`,
        [owner.name, owner.company, owner.email, owner.phone, request.source, currency, userId, now, now]
      );
      clientId = inserted.insertId;
      await logActivity({ entity: 'client', entityId: clientId, body: `Created from request ${ref}`, userId }, tx);
    }

    const projectId = await insertProject(
      {
        client_id: clientId,
        name: project.name,
        type: project.type,
        priority: request.priority,
        is_24h: request.is_24h,
        description: project.description,
        url: null,
        start_date: today(now),
        deadline_at: project.deadline,
        assigned_to: request.assigned_to,
        budget: project.money?.budget ?? null,
        currency,
        ...project.print,
      },
      'planning',
      userId,
      tx
    );

    await changeRequestStatus(tx, { id: requestId, to: 'won', userId });
    await tx.run('UPDATE requests SET client_id = ?, project_id = ? WHERE id = ?', [clientId, projectId, requestId]);

    const noun = AREAS[areaOf(project.type)].project;
    const title = `${noun} ${projectRef(projectId)} ${project.name}`;
    const entries = [
      { entity: 'request', entityId: requestId, body: `${title} created for ${owner.name}` },
      { entity: 'client', entityId: clientId, body: `${title} created from request ${ref}` },
      { entity: 'project', entityId: projectId, body: `Created from request ${ref}` },
    ] as const;
    for (const entry of entries) await logActivity({ ...entry, userId }, tx);
    return { outcome: 'converted', projectId, type: project.type };
  });
