import { isArea } from '@/lib/crm/areas';
import { PRIORITIES, REQUEST_SOURCES, REQUEST_STATUSES, SERVICE_TYPES, labelOf, requestRef } from '@/lib/crm/constants';
import { today, toLocalInput } from '@/lib/crm/dates';
import { requirePermission } from '@/server/auth/session';
import { csvResponse } from '@/server/csv';
import { parseExtra } from '@/server/notifications';
import { readRequestFilters, requestExport } from '@/server/requests';

/** '2026-12-10 15:30' in the CRM's time zone, which spreadsheets recognise as a date. */
const moment = (date: Date | null) => toLocalInput(date).replace('T', ' ');

export async function GET(request: Request): Promise<Response> {
  const query = Object.fromEntries(new URL(request.url).searchParams);
  const area = isArea(query.area) ? query.area : 'web';
  await requirePermission(area);
  const filters = readRequestFilters(query, area);
  const rows = await requestExport(filters);

  return csvResponse(
    `${area}-requests-${today()}.csv`,
    [
      'Reference',
      'Received (Cairo time)',
      'Name',
      'Company',
      'Email',
      'Phone',
      'Service',
      '24-hour',
      'Status',
      'Source',
      'Priority',
      'Estimated value',
      'Currency',
      'Follow-up (Cairo time)',
      'Assigned to',
      'Client',
      'Project',
      'First contacted (Cairo time)',
      'Closed (Cairo time)',
      'Reason lost',
      'Message',
      'Other answers',
    ],
    rows.map((r) => [
      requestRef(r.id),
      moment(r.created_at),
      r.name,
      r.company,
      r.email,
      r.phone,
      labelOf(SERVICE_TYPES, r.type),
      r.is_24h ? 'Yes' : 'No',
      labelOf(REQUEST_STATUSES, r.status),
      labelOf(REQUEST_SOURCES, r.source),
      labelOf(PRIORITIES, r.priority),
      r.estimated_value,
      r.estimated_value === null ? null : r.currency,
      moment(r.follow_up_at),
      r.assignee_name,
      r.client_name,
      r.project_name,
      moment(r.first_contacted_at),
      moment(r.closed_at),
      r.lost_reason,
      r.message,
      Object.entries(parseExtra(r.extra))
        .map(([label, value]) => `${label}: ${value}`)
        .join('\n'),
    ])
  );
}
