import { OPEN_REQUEST_STATUSES, type RequestStatus } from '@/lib/crm/constants';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';

export interface FollowUpLabel {
  text: string;
  overdue: boolean;
  /** The exact date and time. */
  title: string;
}

/** Null when there is nothing to follow up: no date, or the request is closed. */
export function followUpLabel(date: Date | null, status: RequestStatus): FollowUpLabel | null {
  if (!date || !OPEN_REQUEST_STATUSES.includes(status)) return null;
  const overdue = date.getTime() < Date.now();
  return { text: `${overdue ? 'Overdue, ' : ''}${formatRelative(date)}`, overdue, title: formatDateTime(date) };
}
