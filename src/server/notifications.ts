import 'server-only';
import { db, type Db } from './db';
import { purgeRateLimits } from './auth/rate-limit';
import { getWhatsAppSettings, isWhatsAppReady } from './settings';
import { buildAlert } from './whatsapp/message';
import { sendAlert } from './whatsapp/providers';

// Alerts are written to the `notifications` table together with the request and sent
// right afterwards. If sending fails they are retried by a timer in this process, by
// the scheduled job (/api/cron) and whenever another request comes in.

/** Minutes to wait after each failed attempt. */
const BACKOFF = [1, 3, 10, 30, 60, 180, 360];
const LOCK_MS = 60_000;
/** WhatsApp allows one message to the same person every six seconds. */
const GAP_MS = 6_500;
/** A spam wave shouldn't turn into hundreds of messages. The rest follow when the hour has passed. */
const MAX_PER_HOUR = 40;

export type NotificationStatus = 'pending' | 'sent' | 'failed' | 'skipped';

export interface NotificationRow {
  id: number;
  request_id: number;
  status: NotificationStatus;
  attempts: number;
  next_attempt_at: Date;
  provider: string | null;
  last_error: string | null;
  sent_at: Date | null;
  created_at: Date;
}

/** Queues an alert. Call `drainNotifications` afterwards, outside the transaction. */
export const queueAlert = (requestId: number, on: Db = db) => {
  const now = new Date();
  return on.run('INSERT INTO notifications (request_id, next_attempt_at, created_at) VALUES (?, ?, ?)', [requestId, now, now]);
};

export const latestAlert = (requestId: number) =>
  db.row<NotificationRow>('SELECT * FROM notifications WHERE request_id = ? ORDER BY id DESC LIMIT 1', [requestId]);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface DueRow {
  id: number;
  request_id: number;
  attempts: number;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  type: string;
  is_24h: number;
  message: string | null;
  extra: string | null;
}

export function parseExtra(value: string | null): Record<string, string> {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).map(([k, v]) => [k, String(v)]));
  } catch {
    return {};
  }
}

let running: Promise<number> | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let timerAt = 0;

/** Sends everything that is due and returns how many alerts went out. Safe to call at any time. */
export function drainNotifications(): Promise<number> {
  // A call that arrives mid-run waits and looks again, so a request that was
  // queued a moment ago is never left for the next retry.
  const next = (running ?? Promise.resolve(0)).then(drain).catch((error) => {
    console.error('[crm] Sending WhatsApp alerts failed:', error);
    scheduleRetry(60_000);
    return 0;
  });
  running = next;
  void next.then(() => {
    if (running === next) running = null;
  });
  return next;
}

async function drain(): Promise<number> {
  const settings = await getWhatsAppSettings();

  if (!isWhatsAppReady(settings)) {
    // Not set up: don't hold them back and flood the phone on the day it is.
    await db.run(
      "UPDATE notifications SET status = 'skipped', last_error = 'WhatsApp alerts were not set up.' WHERE status = 'pending'"
    );
    return 0;
  }

  let sent = 0;
  for (;;) {
    const now = new Date();
    const recent = await db.row<{ n: number }>(
      "SELECT COUNT(*) AS n FROM notifications WHERE status = 'sent' AND sent_at > ?",
      [new Date(now.getTime() - 3_600_000)]
    );
    if (Number(recent?.n ?? 0) >= MAX_PER_HOUR) {
      scheduleRetry(10 * 60_000);
      return sent;
    }

    const due = await db.row<DueRow>(
      `SELECT n.id, n.request_id, n.attempts, r.name, r.company, r.email, r.phone, r.type, r.is_24h, r.message, r.extra
       FROM notifications n JOIN requests r ON r.id = n.request_id
       WHERE n.status = 'pending' AND n.next_attempt_at <= ? AND (n.locked_until IS NULL OR n.locked_until < ?)
       ORDER BY r.is_24h DESC, n.id DESC LIMIT 1`,
      [now, now]
    );
    if (!due) {
      await scheduleNext();
      return sent;
    }

    // Claim it, in case another process is doing the same.
    const claim = await db.run(
      `UPDATE notifications SET locked_until = ?, attempts = attempts + 1
       WHERE id = ? AND status = 'pending' AND attempts = ? AND (locked_until IS NULL OR locked_until < ?)`,
      [new Date(now.getTime() + LOCK_MS), due.id, due.attempts, now]
    );
    if (claim.affectedRows !== 1) continue;

    if (sent > 0) await wait(GAP_MS);

    const result = await sendAlert(
      settings,
      buildAlert({
        id: due.request_id,
        name: due.name,
        company: due.company,
        email: due.email,
        phone: due.phone,
        type: due.type,
        is24h: due.is_24h === 1,
        message: due.message,
        extra: parseExtra(due.extra),
      }),
      // Once is enough; the retries are for the template.
      { plainText: due.attempts === 0 }
    );

    if (result.ok) {
      sent += 1;
      await db.run(
        `UPDATE notifications SET status = 'sent', sent_at = ?, provider = ?, provider_message_id = ?,
           last_error = NULL, locked_until = NULL WHERE id = ?`,
        [new Date(), settings.provider, result.id, due.id]
      );
      continue;
    }

    // Whatever the reason: an expired token or a template in review can be put right before the next try.
    const delay = BACKOFF[due.attempts];
    console.error(`[crm] WhatsApp alert ${due.id} was not sent: ${result.error}`);
    await db.run(
      `UPDATE notifications SET status = ?, next_attempt_at = ?, provider = ?, last_error = ?, locked_until = NULL WHERE id = ?`,
      [
        delay === undefined ? 'failed' : 'pending',
        new Date(Date.now() + (delay ?? 0) * 60_000),
        settings.provider,
        result.error.slice(0, 500),
        due.id,
      ]
    );
  }
}

/** Wakes up for the next alert that is waiting, if there is one. */
async function scheduleNext() {
  const next = await db.row<{ at: Date | null }>("SELECT MIN(next_attempt_at) AS at FROM notifications WHERE status = 'pending'");
  if (next?.at) scheduleRetry(Math.max(next.at.getTime() - Date.now() + 1_000, 30_000));
}

/** Keeps whichever is sooner, this or the retry already planned. */
function scheduleRetry(ms: number) {
  const at = Date.now() + ms;
  if (timer && timerAt <= at) return;
  if (timer) clearTimeout(timer);
  timerAt = at;
  timer = setTimeout(() => {
    timer = null;
    void drainNotifications();
  }, ms);
  timer.unref?.();
}

/**
 * For when the settings work again: alerts of the last three days that didn't go out are due now, whether they
 * were given up on or wait for their next try. Only the latest one of each request.
 */
export async function requeueFailedAlerts(): Promise<void> {
  const now = new Date();
  const waiting = "status IN ('failed', 'pending') AND (locked_until IS NULL OR locked_until < ?)";
  const alerts = await db.rows<{ id: number }>(
    `SELECT n.id FROM notifications n WHERE ${waiting} AND n.created_at > ?
       AND NOT EXISTS (SELECT 1 FROM notifications later WHERE later.request_id = n.request_id AND later.id > n.id)`,
    [now, new Date(now.getTime() - 3 * 86_400_000)]
  );
  if (!alerts.length) return;
  await db.run(
    `UPDATE notifications SET status = 'pending', attempts = 0, next_attempt_at = ?, locked_until = NULL
     WHERE id IN (?) AND ${waiting}`,
    [now, alerts.map((a) => a.id), now]
  );
}

/** For the scheduled job. */
export async function runScheduledWork(): Promise<{ sent: number }> {
  const sent = await drainNotifications();
  await purgeRateLimits();
  return { sent };
}
