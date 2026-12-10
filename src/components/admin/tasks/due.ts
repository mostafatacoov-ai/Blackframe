import { CRM_TIME_ZONE } from '@/lib/crm/constants';
import { daysBetween, formatDate, fromLocalInput, toLocalInput, today, type IsoDate } from '@/lib/crm/dates';

// Most tasks are due on a day rather than at a time. Those are stored as the last
// minute of that day, so they only become overdue when the day is over, and the
// time is left out on screen.

const END_OF_DAY = '23:59';

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: CRM_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

/** '2026-12-10' and an optional '15:30' -> the moment the task is due. Null when invalid. */
export const dueMoment = (date: IsoDate, time?: string): Date | null => fromLocalInput(`${date}T${time || END_OF_DAY}`);

/** The moment a task is due -> the values of its date and time inputs. */
export function dueInputs(due: Date | null): { date: string; time: string } {
  if (!due) return { date: '', time: '' };
  const [date, time] = toLocalInput(due).split('T');
  return { date, time: time === END_OF_DAY ? '' : time };
}

/** 'Due today, 3:30 pm', 'Due tomorrow', 'Due 14 Dec 2026', 'Overdue by 3 days (7 Dec 2026)'. */
export function describeDue(due: Date, now: Date): { text: string; overdue: boolean } {
  const overdue = due < now;
  const { date, time } = dueInputs(due);
  const clock = time && `, ${timeFormat.format(due)}`;
  const days = daysBetween(today(now), date);

  if (days < 0) return { text: `Overdue by ${days === -1 ? '1 day' : `${-days} days`} (${formatDate(date)}${clock})`, overdue };
  if (days === 0) return { text: `${overdue ? 'Overdue, was due' : 'Due'} today${clock}`, overdue };
  return { text: `Due ${days === 1 ? 'tomorrow' : formatDate(date)}${clock}`, overdue };
}
