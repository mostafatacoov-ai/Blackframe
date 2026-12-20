import 'server-only';
import { createHash } from 'node:crypto';
import { isIP, isIPv6 } from 'node:net';
import { headers } from 'next/headers';
import { db } from '../db';

/**
 * Counts a hit against `name:key` and reports whether it is still within the limit.
 * Keys are hashed, so neither IP addresses nor emails are kept in the table.
 */
export async function hit(name: string, key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const bucket = `${name}:${createHash('sha256').update(key).digest('hex').slice(0, 40)}`;
  const now = new Date();
  const resetsAt = new Date(now.getTime() + windowSeconds * 1000);
  // `hits` is assigned first because MySQL evaluates these left to right, using the old `resets_at`.
  await db.run(
    `INSERT INTO rate_limits (bucket, hits, resets_at) VALUES (?, 1, ?)
     ON DUPLICATE KEY UPDATE
       hits = IF(resets_at <= ?, 1, hits + 1),
       resets_at = IF(resets_at <= ?, ?, resets_at)`,
    [bucket, resetsAt, now, now, resetsAt]
  );
  const row = await db.row<{ hits: number }>('SELECT hits FROM rate_limits WHERE bucket = ?', [bucket]);
  // Periodically prune expired rows so the table stays small even without cron.
  if (Math.random() < 0.01) {
    purgeRateLimits().catch(() => {});
  }
  return (row?.hits ?? 0) <= limit;
}

export async function clearHits(name: string, key: string): Promise<void> {
  const bucket = `${name}:${createHash('sha256').update(key).digest('hex').slice(0, 40)}`;
  await db.run('DELETE FROM rate_limits WHERE bucket = ?', [bucket]);
}

export const purgeRateLimits = () => db.run('DELETE FROM rate_limits WHERE resets_at < ?', [new Date()]);

/**
 * How many of the last entries in X-Forwarded-For were added by the hosting. Anything before
 * them was sent by the visitor and can be made up. /api/cron?debug=1 shows what arrives.
 */
function trustedProxyCount(): number {
  const raw = Number(process.env.TRUSTED_PROXIES);
  return Number.isInteger(raw) && raw >= 1 && raw <= 10 ? raw : 1;
}

/** The visitor's address as the hosting saw it. For limits and for the list of sessions, not proof of identity. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = (h.get('x-forwarded-for') ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter((part) => isIP(part) !== 0);
  const candidate = forwarded.at(-trustedProxyCount()) ?? forwarded[0];
  return (candidate ?? 'unknown').slice(0, 64);
}

/** An IPv6 connection usually has a whole /64 to itself, so for limits that counts as one address. */
export async function clientKey(): Promise<string> {
  const ip = await clientIp();
  if (!isIPv6(ip) || ip.includes('.')) return ip;
  const [head, tail] = ip.split('::');
  const start = head ? head.split(':') : [];
  const end = tail ? tail.split(':') : [];
  const groups = tail === undefined ? start : [...start, ...Array(8 - start.length - end.length).fill('0'), ...end];
  return groups
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(':');
}
