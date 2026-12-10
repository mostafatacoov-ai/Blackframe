import type { NextRequest } from 'next/server';
import {
  DEPARTMENTS,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
  USER_ROLES,
  employeeRef,
  labelOf,
} from '@/lib/crm/constants';
import { today } from '@/lib/crm/dates';
import { requirePermission } from '@/server/auth/session';
import { csvResponse } from '@/server/csv';
import { employeeFilter, listEmployees } from '@/server/hr';

export async function GET(request: NextRequest) {
  await requirePermission('hr');
  const filter = employeeFilter(Object.fromEntries(request.nextUrl.searchParams));
  const employees = await listEmployees(filter, { limit: 5000, offset: 0 });

  return csvResponse(
    `employees-${today()}.csv`,
    [
      'ID',
      'Name',
      'Job title',
      'Department',
      'Type',
      'Status',
      'Email',
      'Phone',
      'Hire date',
      'End date',
      'Salary',
      'Currency',
      'CRM role',
      'CRM email',
      'National ID',
      'Emergency contact',
      'Notes',
    ],
    employees.map((e) => [
      employeeRef(e.id),
      e.name,
      e.job_title,
      labelOf(DEPARTMENTS, e.department),
      labelOf(EMPLOYMENT_TYPES, e.employment_type),
      labelOf(EMPLOYEE_STATUSES, e.status),
      e.email,
      e.phone,
      e.hire_date,
      e.end_date,
      e.salary,
      e.currency,
      e.user_role ? labelOf(USER_ROLES, e.user_role) : '',
      e.user_email,
      e.national_id,
      e.emergency_contact,
      e.notes,
    ])
  );
}
