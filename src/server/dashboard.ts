import 'server-only';
import { areaOf, type Area } from '@/lib/crm/areas';
import {
  OPEN_PROJECT_STATUSES,
  OPEN_REQUEST_STATUSES,
  type Currency,
  type ProjectStatus,
  type RequestSource,
  type RequestStatus,
  type ServiceType,
} from '@/lib/crm/constants';
import { addDays, monthStart, startOfDay, today } from '@/lib/crm/dates';
import { addTo, toCents, type MoneyByCurrency } from '@/lib/crm/money';
import { hasPermission } from '@/lib/crm/permissions';
import type { SessionUser } from './auth/session';
import { db } from './db';
import { cashFlow, financeSummary } from './finance';
import { hrSummary } from './hr';
import type { AlertChannel, NotificationRow } from './notifications';
import { getEmailSettings, getWhatsAppSettings, isEmailReady, isWhatsAppReady } from './settings';
import { listTasks, taskCounts, type Task } from './tasks';

const DAY = 86_400_000;
/** Rows per list. The rest is one click away. */
const LIMIT = 8;
/** Period for the win rate and the sources. */
export const REPORT_DAYS = 90;

/** The first rows of a list, and how many there are in total. */
export interface Excerpt<T> {
  rows: T[];
  total: number;
}

/** For queries that select `COUNT(*) OVER () AS matches`: the count ignores LIMIT. */
const excerpt = <T extends { matches: number }>(rows: T[]): Excerpt<T> => ({ rows, total: Number(rows[0]?.matches ?? 0) });

/** Figures are kept apart for the two areas. The lists of what to do show both together. */
const perArea = <R extends { type: ServiceType }, T>(rows: R[], sum: (rows: R[]) => T): Record<Area, T> => ({
  web: sum(rows.filter((r) => areaOf(r.type) === 'web')),
  printing: sum(rows.filter((r) => areaOf(r.type) === 'printing')),
});

const total = <R>(rows: R[], value: (row: R) => string | number | null) => rows.reduce((n, row) => n + Number(value(row) ?? 0), 0);

/* ---------------------------------------------------------------- What to do now */

export interface WaitingRequest {
  id: number;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  type: ServiceType;
  is_24h: number;
  locale: string | null;
  created_at: Date;
}

const waitingRequests = async () =>
  excerpt(
    await db.rows<WaitingRequest & { matches: number }>(
      `SELECT r.id, r.name, r.company, r.email, r.phone, r.type, r.is_24h, r.locale, r.created_at, COUNT(*) OVER () AS matches
       FROM requests r WHERE r.status = 'new'
       ORDER BY r.is_24h DESC, r.created_at, r.id LIMIT ?`,
      [LIMIT]
    )
  );

export interface DueProject {
  id: number;
  name: string;
  type: ServiceType;
  status: ProjectStatus;
  is_24h: number;
  deadline_at: Date | null;
  client_name: string;
  assignee_name: string | null;
}

/** Open 24-hour projects, then every other project or print order that is late or due within seven days. */
const dueProjects = async (date: string) =>
  excerpt(
    await db.rows<DueProject & { matches: number }>(
      `SELECT p.id, p.name, p.type, p.status, p.is_24h, p.deadline_at, c.name AS client_name, u.name AS assignee_name,
         COUNT(*) OVER () AS matches
       FROM projects p JOIN clients c ON c.id = p.client_id LEFT JOIN users u ON u.id = p.assigned_to
       WHERE p.status IN (?) AND (p.is_24h = 1 OR p.deadline_at < ?)
       ORDER BY p.is_24h DESC, p.deadline_at IS NULL, p.deadline_at, p.id LIMIT ?`,
      [OPEN_PROJECT_STATUSES, startOfDay(addDays(date, 8)), LIMIT]
    )
  );

export interface FollowUp {
  id: number;
  name: string;
  company: string | null;
  phone: string | null;
  type: ServiceType;
  status: RequestStatus;
  follow_up_at: Date;
  assignee_name: string | null;
}

/** Due today or earlier. */
const followUps = async (endOfToday: Date) =>
  excerpt(
    await db.rows<FollowUp & { matches: number }>(
      `SELECT r.id, r.name, r.company, r.phone, r.type, r.status, r.follow_up_at, u.name AS assignee_name,
         COUNT(*) OVER () AS matches
       FROM requests r LEFT JOIN users u ON u.id = r.assigned_to
       WHERE r.status IN (?) AND r.follow_up_at < ?
       ORDER BY r.follow_up_at, r.id LIMIT ?`,
      [OPEN_REQUEST_STATUSES, endOfToday, LIMIT]
    )
  );

/** Due today or earlier. */
async function myTasks(userId: number, now: Date, endOfToday: Date): Promise<Excerpt<Task>> {
  const filter = { q: '', view: 'open', who: 'me' } as const;
  const [tasks, { groups }] = await Promise.all([listTasks(filter, userId, LIMIT, 0), taskCounts(filter, userId, now)]);
  // The list is in order of due date, undated ones last.
  return { rows: tasks.filter((t) => t.due_at && t.due_at < endOfToday), total: groups.overdue + groups.today };
}

/* ---------------------------------------------------------------- Alerts */

export interface FailedAlert {
  request_id: number;
  name: string;
  type: ServiceType;
  channel: AlertChannel;
}

/**
 * Requests that nobody heard about: a channel's latest alert was given up on, or failed so often that something
 * must be wrong, and no alert about them went out on any channel.
 */
async function failedAlerts(since: Date): Promise<FailedAlert[]> {
  const rows = await db.rows<FailedAlert>(
    `SELECT n.request_id, r.name, r.type, n.channel FROM notifications n JOIN requests r ON r.id = n.request_id
     WHERE (n.status = 'failed' OR (n.status = 'pending' AND n.attempts >= 3)) AND n.created_at >= ?
       AND NOT EXISTS (
         SELECT 1 FROM notifications later WHERE later.request_id = n.request_id AND later.channel = n.channel AND later.id > n.id
       )
       AND NOT EXISTS (SELECT 1 FROM notifications ok WHERE ok.request_id = n.request_id AND ok.status = 'sent')
     ORDER BY n.id DESC`,
    [since]
  );
  // Once per request, even when both channels failed.
  const seen = new Set<number>();
  return rows.filter((row) => !seen.has(row.request_id) && seen.add(row.request_id));
}

export type RecentAlert = Pick<NotificationRow, 'id' | 'request_id' | 'status' | 'last_error' | 'sent_at' | 'created_at'> & {
  name: string;
};

/** For the settings pages. */
export const recentAlerts = (channel: AlertChannel, limit: number) =>
  db.rows<RecentAlert>(
    `SELECT n.id, n.request_id, n.status, n.last_error, n.sent_at, n.created_at, r.name
     FROM notifications n JOIN requests r ON r.id = n.request_id WHERE n.channel = ? ORDER BY n.id DESC LIMIT ?`,
    [channel, limit]
  );

/* ---------------------------------------------------------------- Figures */

export interface Stage {
  status: RequestStatus;
  count: number;
  totals: MoneyByCurrency;
}

interface PipelineRow {
  type: ServiceType;
  status: RequestStatus;
  currency: Currency;
  n: number;
  total: string | null;
  blank: string;
}

const sumPipeline = (rows: PipelineRow[]) => ({
  count: total(rows, (r) => r.n),
  totals: rows.reduce<MoneyByCurrency>((totals, r) => addTo(totals, r.currency, toCents(r.total)), {}),
});

const pipeline = async () =>
  perArea(
    await db.rows<PipelineRow>(
      `SELECT r.type, r.status, r.currency, COUNT(*) AS n, SUM(r.estimated_value) AS total, SUM(r.estimated_value IS NULL) AS blank
       FROM requests r WHERE r.status IN (?) GROUP BY r.type, r.status, r.currency`,
      [OPEN_REQUEST_STATUSES]
    ),
    (rows) => ({
      ...sumPipeline(rows),
      withoutEstimate: total(rows, (r) => r.blank),
      stages: OPEN_REQUEST_STATUSES.map((status): Stage => ({ status, ...sumPipeline(rows.filter((r) => r.status === status)) })),
    })
  );

/** The last seven days against the seven before, to the hour, so that the day in progress doesn't count against them. */
async function newRequests(now: Date) {
  const week = new Date(now.getTime() - 7 * DAY);
  const rows = await db.rows<{ type: ServiceType; recent: string; earlier: string }>(
    `SELECT r.type, SUM(r.created_at >= ?) AS recent, SUM(r.created_at < ?) AS earlier
     FROM requests r WHERE r.created_at >= ? GROUP BY r.type`,
    [week, week, new Date(now.getTime() - 14 * DAY)]
  );
  return perArea(rows, (list) => ({ recent: total(list, (r) => r.recent), earlier: total(list, (r) => r.earlier) }));
}

const openProjects = async () =>
  perArea(
    await db.rows<{ type: ServiceType; n: number; on_hold: string }>(
      "SELECT p.type, COUNT(*) AS n, SUM(p.status = 'on_hold') AS on_hold FROM projects p WHERE p.status IN (?) GROUP BY p.type",
      [OPEN_PROJECT_STATUSES]
    ),
    (rows) => ({ total: total(rows, (r) => r.n), onHold: total(rows, (r) => r.on_hold) })
  );

const closedRequests = async (since: Date) =>
  perArea(
    await db.rows<{ type: ServiceType; won: string; n: number }>(
      `SELECT r.type, SUM(r.status = 'won') AS won, COUNT(*) AS n
       FROM requests r WHERE r.status IN ('won', 'lost') AND r.closed_at >= ? GROUP BY r.type`,
      [since]
    ),
    (rows) => ({ won: total(rows, (r) => r.won), closed: total(rows, (r) => r.n) })
  );

const requestSources = (since: Date) =>
  db.rows<{ source: RequestSource; n: number }>(
    'SELECT r.source, COUNT(*) AS n FROM requests r WHERE r.created_at >= ? GROUP BY r.source ORDER BY n DESC, r.source',
    [since]
  );

/** Owners only. */
async function money(date: string) {
  const [month, all] = await Promise.all([cashFlow(monthStart(date), monthStart(date, 1)), financeSummary()]);
  return { received: month.income, outstanding: all.outstanding, overdue: all.overdue };
}

/* ---------------------------------------------------------------- The whole page */

/** Whether the first steps have been taken. */
async function progress(): Promise<{ business: boolean; clients: boolean; requests: boolean }> {
  const row = await db.row<{ business: number; clients: number; requests: number }>(
    `SELECT EXISTS (SELECT 1 FROM settings s WHERE s.name = 'business') AS business,
       EXISTS (SELECT 1 FROM clients c) AS clients, EXISTS (SELECT 1 FROM requests r) AS requests`
  );
  return { business: row?.business === 1, clients: row?.clients === 1, requests: row?.requests === 1 };
}

/** Financial & HR figures are only read from the database when the user has permission for them. */
export async function getDashboard(user: SessionUser, now: Date) {
  const date = today(now);
  const endOfToday = startOfDay(addDays(date, 1));
  const reportStart = startOfDay(addDays(date, -REPORT_DAYS));
  const canWeb = hasPermission(user, 'web');
  const canPrinting = hasPermission(user, 'printing');
  const canRequests = canWeb || canPrinting;
  const canTasks = hasPermission(user, 'tasks');
  const canFinance = hasPermission(user, 'finance');
  const canHr = hasPermission(user, 'hr');

  const emptyExcerpt = { rows: [], total: 0 };

  const [waiting, deadlines, due, tasks, [whatsapp, email], failed, stages, requests, projects, closed, sources, done, figures, hr] =
    await Promise.all([
      canRequests ? waitingRequests() : emptyExcerpt,
      canRequests ? dueProjects(date) : emptyExcerpt,
      canRequests ? followUps(endOfToday) : emptyExcerpt,
      canTasks ? myTasks(user.id, now, endOfToday) : emptyExcerpt,
      Promise.all([getWhatsAppSettings(), getEmailSettings()]),
      canRequests ? failedAlerts(new Date(now.getTime() - 7 * DAY)) : [],
      canRequests ? pipeline() : null,
      canRequests ? newRequests(now) : null,
      canRequests ? openProjects() : null,
      canRequests ? closedRequests(reportStart) : null,
      canRequests ? requestSources(reportStart) : [],
      progress(),
      canFinance ? money(date) : null,
      canHr ? hrSummary(date) : null,
    ]);

  const filterArea = <T extends { type: ServiceType }>(ex: Excerpt<T>): Excerpt<T> => {
    const filtered = ex.rows.filter((r) => (areaOf(r.type) === 'printing' ? canPrinting : canWeb));
    return { rows: filtered, total: canWeb && canPrinting ? ex.total : filtered.length };
  };

  return {
    waiting: filterArea(waiting),
    deadlines: filterArea(deadlines),
    followUps: filterArea(due),
    tasks,
    // Only the yes or no: the settings hold credentials.
    alertsReady: { whatsapp: isWhatsAppReady(whatsapp), email: isEmailReady(email) },
    failedAlerts: failed.filter((a) => (areaOf(a.type) === 'printing' ? canPrinting : canWeb)),
    pipeline: stages,
    newRequests: requests,
    projects,
    closed,
    sources: sources.map((s) => ({ source: s.source, count: Number(s.n) })),
    done,
    money: figures,
    hr,
    areas: { web: canWeb, printing: canPrinting },
  };
}

export type Dashboard = Awaited<ReturnType<typeof getDashboard>>;
