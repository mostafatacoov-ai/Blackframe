import { formatRelative } from '@/lib/crm/dates';

const unit = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** '12 min', '5 h 12 min', '3 days 4 h'. The sign doesn't matter. */
export function formatDuration(ms: number): string {
  const minutes = Math.floor(Math.abs(ms) / 60_000);
  if (minutes < 1) return 'less than a minute';
  const hours = Math.floor(minutes / 60);
  if (hours < 1) return `${minutes} min`;
  if (hours < 48) return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`;
  const days = unit(Math.floor(hours / 24), 'day', 'days');
  return hours % 24 ? `${days} ${hours % 24} h` : days;
}

/** 'Due in 3 h', 'Overdue by 2 days'. */
export function describeDeadline(deadline: Date, now: Date): { text: string; overdue: boolean } {
  const overdue = deadline < now;
  const relative = formatRelative(deadline, now);
  if (relative === 'just now') return { text: 'Due now', overdue };
  return { text: overdue ? `Overdue by ${relative.replace(/ ago$/, '')}` : `Due ${relative}`, overdue };
}
