import type { NextRequest } from 'next/server';
import { CLIENT_STATUSES, CURRENCIES, REQUEST_SOURCES, labelOf } from '@/lib/crm/constants';
import { today } from '@/lib/crm/dates';
import { toDecimal } from '@/lib/crm/money';
import { hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { clientFilter, listClients, outstandingByClient } from '@/server/clients';
import { csvResponse } from '@/server/csv';

/** Every client that matches the filters of the list the link was on. */
export async function GET(request: NextRequest) {
  const user = await requirePermission('clients');
  const filter = clientFilter(Object.fromEntries(request.nextUrl.searchParams));
  const [clients, outstanding] = await Promise.all([
    listClients(filter),
    hasPermission(user, 'finance') ? outstandingByClient() : null,
  ]);

  // One column per currency that somebody owes money in.
  const owed = outstanding ? CURRENCIES.filter((c) => clients.some((client) => outstanding.get(client.id)?.[c])) : [];

  return csvResponse(
    `clients-${today()}.csv`,
    [
      'Name',
      'Company',
      'Email',
      'Phone',
      'Website',
      'Address',
      'City',
      'Country',
      'Tax number',
      'Status',
      'Source',
      'Currency',
      'Open projects',
      ...owed.map((c) => `Outstanding ${c}`),
      'Notes',
      'Added',
    ],
    clients.map((client) => [
      client.name,
      client.company,
      client.email,
      client.phone,
      client.website,
      client.address,
      client.city,
      client.country,
      client.tax_number,
      labelOf(CLIENT_STATUSES, client.status),
      client.source && labelOf(REQUEST_SOURCES, client.source),
      client.currency,
      client.open_projects,
      ...owed.map((c) => toDecimal(outstanding?.get(client.id)?.[c] ?? 0)),
      client.notes,
      today(client.created_at),
    ])
  );
}
