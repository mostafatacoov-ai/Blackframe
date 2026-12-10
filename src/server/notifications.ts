import 'server-only';
import { db, type Db } from './db';
import { purgeRateLimits } from './auth/rate-limit';
import { buildEmail } from './email/message';
import { sendEmail } from './email/send';
import { getEmailSettings, getWhatsAppSettings, isEmailReady, isWhatsAppReady } from './settings';
import { buildAlert, type AlertRequest } from './whatsapp/message';
import { sendAlert, type SendResult } from './whatsapp/providers';

// Alerts are written to the `notifications` table together with the request, one for each channel, and
// sent right afterwards. If sending fails they are retried by a timer in this process, by the scheduled
// job (/api/cron) and whenever another request comes in. Each channel has its own tries: an email that
// fails doesn't hold up the WhatsApp message, and the other way round.

/** Minutes to wait after each failed attempt. */
const BACKOFF = [1, 3, 10, 30, 60, 180, 360];
const LOCK_MS = 60_000;
/** A spam wave shouldn't turn into hundreds of messages. The rest follow when the hour has passed. */
const MAX_PER_HOUR = 40;

export const ALERT_CHANNELS = ['whatsapp', 'email'] as const;
export type AlertChannel = (typeof ALERT_CHANNELS)[number];

export const isAlertChannel = (value: string): value is AlertChannel => (ALERT_CHANNELS as readonly string[]).includes(value);

const CHANNELS: Record<AlertChannel, { name: string; /** Between two messages. */ gapMs: number }> = {
  // WhatsApp allows one message to the same person every six seconds.
  whatsapp: { name: 'WhatsApp', gapMs: 6_500 },
  email: { name: 'Email', gapMs: 1_000 },
};

export type NotificationStatus = 'pending' | 'sent' | 'failed' | 'skipped';

export interface NotificationRow {
  id: number;
  request_id: number;
  channel: AlertChannel;
  status: NotificationStatus;
  attempts: number;
  next_attempt_at: Date;
  provider: string | null;
  last_error: string | null;
  sent_at: Date | null;
  created_at: Date;
}

/** Queues an alert on each channel. Call `drainNotifications` afterwards, outside the transaction. */
export async function queueAlert(requestId: number, on: Db = db, channels: readonly AlertChannel[] = ALERT_CHANNELS) {
  const now = new Date();
  const ids: number[] = [];
  for (const channel of channels) {
    const { insertId } = await on.run(
      'INSERT INTO notifications (request_id, channel, next_attempt_at, created_at) VALUES (?, ?, ?, ?)',
      [requestId, channel, now, now]
    );
    ids.push(insertId);
  }
  return ids;
}

export const latestAlert = (requestId: number, channel: AlertChannel) =>
  db.row<NotificationRow>('SELECT * FROM notifications WHERE request_id = ? AND channel = ? ORDER BY id DESC LIMIT 1', [
    requestId,
    channel,
  ]);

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

interface Sender {
  provider: string;
  send: (request: AlertRequest, firstTry: boolean) => Promise<SendResult>;
}

/** Null while the channel is not set up. */
async function senderFor(channel: AlertChannel): Promise<Sender | null> {
  if (channel === 'whatsapp') {
    const settings = await getWhatsAppSettings();
    if (!isWhatsAppReady(settings)) return null;
    return {
      provider: settings.provider,
      // Once is enough; the retries are for the template.
      send: (request, firstTry) => sendAlert(settings, buildAlert(request), { plainText: firstTry }),
    };
  }
  const settings = await getEmailSettings();
  if (!isEmailReady(settings)) return null;
  return { provider: 'smtp', send: (request) => sendEmail(settings, buildEmail(request)) };
}

let running: Promise<number> | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let timerAt = 0;

/** Sends everything that is due and returns how many alerts went out. Safe to call at any time. */
export function drainNotifications(): Promise<number> {
  // A call that arrives mid-run waits and looks again, so a request that was
  // queued a moment ago is never left for the next retry.
  const next = (running ?? Promise.resolve(0)).then(drain).catch((error) => {
    console.error('[crm] Sending alerts failed:', error);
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
  // Side by side, so that one channel's pauses and timeouts don't delay the other.
  const results = await Promise.allSettled(ALERT_CHANNELS.map(drainChannel));
  const failed = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');
  if (failed) throw failed.reason;
  const done = results.map((r) => (r as PromiseFulfilledResult<{ sent: number; capped: boolean }>).value);
  // A channel at its hourly limit has its own retry planned already.
  await scheduleNext(ALERT_CHANNELS.filter((_, i) => !done[i].capped));
  return done.reduce((sum, r) => sum + r.sent, 0);
}

async function drainChannel(channel: AlertChannel): Promise<{ sent: number; capped: boolean }> {
  const sender = await senderFor(channel);
  if (!sender) {
    // Not set up: don't hold them back and flood the phone or the inbox on the day it is.
    await db.run("UPDATE notifications SET status = 'skipped', last_error = ? WHERE status = 'pending' AND channel = ?", [
      `${CHANNELS[channel].name} alerts were not set up.`,
      channel,
    ]);
    return { sent: 0, capped: false };
  }

  let sent = 0;
  for (;;) {
    const now = new Date();
    const recent = await db.row<{ n: number }>(
      "SELECT COUNT(*) AS n FROM notifications WHERE status = 'sent' AND channel = ? AND sent_at > ?",
      [channel, new Date(now.getTime() - 3_600_000)]
    );
    if (Number(recent?.n ?? 0) >= MAX_PER_HOUR) {
      scheduleRetry(10 * 60_000);
      return { sent, capped: true };
    }

    const due = await db.row<DueRow>(
      `SELECT n.id, n.request_id, n.attempts, r.name, r.company, r.email, r.phone, r.type, r.is_24h, r.message, r.extra
       FROM notifications n JOIN requests r ON r.id = n.request_id
       WHERE n.channel = ? AND n.status = 'pending' AND n.next_attempt_at <= ? AND (n.locked_until IS NULL OR n.locked_until < ?)
       ORDER BY r.is_24h DESC, n.id DESC LIMIT 1`,
      [channel, now, now]
    );
    if (!due) return { sent, capped: false };

    // Claim it, in case another process is doing the same.
    const claim = await db.run(
      `UPDATE notifications SET locked_until = ?, attempts = attempts + 1
       WHERE id = ? AND status = 'pending' AND attempts = ? AND (locked_until IS NULL OR locked_until < ?)`,
      [new Date(now.getTime() + LOCK_MS), due.id, due.attempts, now]
    );
    if (claim.affectedRows !== 1) continue;

    if (sent > 0) await wait(CHANNELS[channel].gapMs);

    const result = await sender.send(
      {
        id: due.request_id,
        name: due.name,
        company: due.company,
        email: due.email,
        phone: due.phone,
        type: due.type,
        is24h: due.is_24h === 1,
        message: due.message,
        extra: parseExtra(due.extra),
      },
      due.attempts === 0
    );

    if (result.ok) {
      sent += 1;
      await db.run(
        `UPDATE notifications SET status = 'sent', sent_at = ?, provider = ?, provider_message_id = ?,
           last_error = NULL, locked_until = NULL WHERE id = ?`,
        [new Date(), sender.provider, result.id, due.id]
      );
      continue;
    }

    // Whatever the reason: an expired token or a template in review can be put right before the next try.
    const delay = BACKOFF[due.attempts];
    console.error(`[crm] ${CHANNELS[channel].name} alert ${due.id} was not sent: ${result.error}`);
    await db.run(
      `UPDATE notifications SET status = ?, next_attempt_at = ?, provider = ?, last_error = ?, locked_until = NULL WHERE id = ?`,
      [
        delay === undefined ? 'failed' : 'pending',
        new Date(Date.now() + (delay ?? 0) * 60_000),
        sender.provider,
        result.error.slice(0, 500),
        due.id,
      ]
    );
  }
}

/** Wakes up for the next alert that is waiting, if there is one. */
async function scheduleNext(channels: readonly AlertChannel[]) {
  if (!channels.length) return;
  const next = await db.row<{ at: Date | null }>(
    "SELECT MIN(next_attempt_at) AS at FROM notifications WHERE status = 'pending' AND channel IN (?)",
    [channels]
  );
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
 * For when a channel's settings work again: its alerts of the last three days that didn't go out are due now,
 * whether they were given up on or wait for their next try. Only the latest one of each request.
 */
export async function requeueFailedAlerts(channel: AlertChannel): Promise<void> {
  const now = new Date();
  const waiting = "status IN ('failed', 'pending') AND (locked_until IS NULL OR locked_until < ?)";
  const alerts = await db.rows<{ id: number }>(
    `SELECT n.id FROM notifications n WHERE n.channel = ? AND ${waiting} AND n.created_at > ?
       AND NOT EXISTS (
         SELECT 1 FROM notifications later WHERE later.request_id = n.request_id AND later.channel = n.channel AND later.id > n.id
       )`,
    [channel, now, new Date(now.getTime() - 3 * 86_400_000)]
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
