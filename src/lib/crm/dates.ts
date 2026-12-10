import { CRM_TIME_ZONE } from './constants';

// Moments (created_at, deadlines) are stored in UTC and shown in CRM_TIME_ZONE.
// Calendar dates (invoice date, payment date) are plain 'YYYY-MM-DD' strings and
// never go through a time zone conversion.

export type IsoDate = string;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const LOCAL_DATETIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?$/;

const parts = new Intl.DateTimeFormat('en-CA', {
  timeZone: CRM_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

function zoned(date: Date) {
  const out: Record<string, number> = {};
  for (const { type, value } of parts.formatToParts(date)) {
    if (type !== 'literal') out[type] = Number(value);
  }
  return out as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

export const isValidIsoDate = (value: string): value is IsoDate => {
  const m = ISO_DATE.exec(value);
  if (!m) return false;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (year < 1990 || year > 2200) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
};

/** Today's calendar date in the CRM's time zone. */
export const today = (now: Date = new Date()): IsoDate => {
  const z = zoned(now);
  return `${z.year}-${pad(z.month)}-${pad(z.day)}`;
};

export const addDays = (date: IsoDate, days: number): IsoDate => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

/** First day of the month `offset` months away from the month `date` is in. */
export const monthStart = (date: IsoDate, offset = 0): IsoDate => {
  const [y, m] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + offset, 1)).toISOString().slice(0, 10);
};

/** Whole days from a to b (negative when b is earlier). */
export const daysBetween = (a: IsoDate, b: IsoDate): number =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/**
 * Wall-clock time in the CRM's time zone -> the UTC moment. Follows daylight saving. In Egypt the clocks
 * go forward at midnight, so once a year 00:00 to 00:59 don't exist: those become the first hour that does.
 */
function wallToUtc(y: number, mo: number, d: number, h: number, mi: number): Date {
  const target = Date.UTC(y, mo - 1, d, h, mi);
  let guess = target;
  let previous = guess;
  for (let i = 0; i < 3; i++) {
    const z = zoned(new Date(guess));
    const seen = Date.UTC(z.year, z.month - 1, z.day, z.hour, z.minute);
    if (seen === target) return new Date(guess);
    previous = guess;
    guess += target - seen;
  }
  return new Date(Math.max(guess, previous));
}

/** Value of an <input type="datetime-local"> -> UTC moment. Null when invalid. */
export function fromLocalInput(value: string): Date | null {
  const m = LOCAL_DATETIME.exec(value);
  if (!m || !isValidIsoDate(`${m[1]}-${m[2]}-${m[3]}`)) return null;
  const [h, mi] = [Number(m[4]), Number(m[5])];
  if (h > 23 || mi > 59) return null;
  return wallToUtc(Number(m[1]), Number(m[2]), Number(m[3]), h, mi);
}

/** UTC moment -> value for an <input type="datetime-local">. */
export const toLocalInput = (date: Date | null | undefined): string => {
  if (!date) return '';
  const z = zoned(date);
  return `${z.year}-${pad(z.month)}-${pad(z.day)}T${pad(z.hour)}:${pad(z.minute)}`;
};

/** UTC moment at which a calendar date begins in the CRM's time zone. */
export const startOfDay = (date: IsoDate): Date => {
  const [y, m, d] = date.split('-').map(Number);
  return wallToUtc(y, m, d, 0, 0);
};

const dateFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: CRM_TIME_ZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});
const monthFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'short', year: 'numeric' });

/** '2026-12-10' -> '10 Dec 2026' */
export const formatDate = (date: IsoDate | null | undefined): string =>
  date && ISO_DATE.test(date) ? dateFormat.format(new Date(`${date}T00:00:00Z`)) : '';

/** UTC moment -> '10 Dec 2026, 3:30 pm' in the CRM's time zone */
export const formatDateTime = (date: Date | null | undefined): string => (date ? dateTimeFormat.format(date) : '');

/** '2026-12-01' -> 'Dec 2026' */
export const formatMonth = (date: IsoDate): string => monthFormat.format(new Date(`${date}T00:00:00Z`));

/** '5 min ago', 'in 3 h', '2 days ago'. */
export function formatRelative(date: Date, now: Date = new Date()): string {
  const diff = date.getTime() - now.getTime();
  const abs = Math.abs(diff);
  const minutes = Math.round(abs / 60_000);
  let text: string;
  if (minutes < 1) return 'just now';
  if (minutes < 60) text = `${minutes} min`;
  else if (minutes < 60 * 36) text = `${Math.round(minutes / 60)} h`;
  else {
    const days = Math.round(minutes / 1440);
    text = `${days} days`;
  }
  return diff < 0 ? `${text} ago` : `in ${text}`;
}
