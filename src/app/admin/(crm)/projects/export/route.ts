import type { NextRequest } from 'next/server';
import { isArea, statusesIn } from '@/lib/crm/areas';
import { PRIORITIES, SERVICE_TYPES, labelOf, projectRef } from '@/lib/crm/constants';
import { toLocalInput, today } from '@/lib/crm/dates';
import { PRINT_FIELDS } from '@/lib/crm/print';
import { hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { csvResponse } from '@/server/csv';
import { listProjects, projectFilter } from '@/server/projects';

/** '2026-12-10 15:30' in the CRM's time zone. */
const moment = (date: Date | null) => toLocalInput(date).replace('T', ' ');

/** Every project that matches the filters of the list the link was on. */
export async function GET(request: NextRequest) {
  const query = Object.fromEntries(request.nextUrl.searchParams);
  const area = isArea(query.area) ? query.area : 'web';
  const user = await requirePermission(area);
  const withMoney = hasPermission(user, 'finance');
  const printing = area === 'printing';
  const filter = projectFilter(query, area);
  const projects = await listProjects(filter, { withMoney });

  return csvResponse(
    `${printing ? 'print-orders' : 'projects'}-${today()}.csv`,
    [
      'Reference',
      'Name',
      'Client',
      'Company',
      'Service',
      'Status',
      'Priority',
      '24-hour',
      'Start date',
      'Deadline',
      'Completed',
      'Tasks done',
      'Tasks',
      'Assigned to',
      ...(printing ? PRINT_FIELDS.map((f) => f.label) : ['Website address']),
      ...(withMoney ? ['Budget', 'Currency'] : []),
      'Description',
      'Created',
    ],
    projects.map((p) => [
      projectRef(p.id),
      p.name,
      p.client_name,
      p.client_company,
      labelOf(SERVICE_TYPES, p.type),
      labelOf(statusesIn(area), p.status),
      labelOf(PRIORITIES, p.priority),
      p.is_24h === 1 ? 'Yes' : 'No',
      p.start_date,
      moment(p.deadline_at),
      moment(p.completed_at),
      p.tasks_done,
      p.tasks_total,
      p.assignee_name,
      ...(printing ? PRINT_FIELDS.map((f) => p[f.name]) : [p.url]),
      ...(withMoney ? [p.budget, p.budget && p.currency] : []),
      p.description,
      today(p.created_at),
    ])
  );
}
