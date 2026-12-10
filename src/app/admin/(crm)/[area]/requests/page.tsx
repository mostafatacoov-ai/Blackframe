import type { Metadata } from 'next';
import Form from 'next/form';
import Link from '@/components/admin/Link';
import { Download, Plus } from 'lucide-react';
import { AREAS, servicesIn, type Area } from '@/lib/crm/areas';
import { REQUEST_SOURCES, REQUEST_STATUSES, SERVICE_TYPES, labelOf } from '@/lib/crm/constants';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';
import { toCents } from '@/lib/crm/money';
import { requestPrintSummary } from '@/lib/crm/print';
import { Board, type BoardColumn } from '@/components/admin/requests/Board';
import { followUpLabel } from '@/components/admin/requests/follow-up';
import { RequestTable } from '@/components/admin/requests/RequestTable';
import { Checkbox, Input, Select } from '@/components/admin/form';
import { EmptyState, FilterTabs, PageHeader, Pagination, withQuery } from '@/components/admin/ui';
import { requireUser } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { parseExtra } from '@/server/notifications';
import {
  BOARD_CLOSED_DAYS,
  countRequests,
  isOpenStatus,
  listRequests,
  readRequestFilters,
  requestBoard,
  requestQuery,
  type RawQuery,
  type RequestFilters,
  type RequestTab,
} from '@/server/requests';
import { readArea, type AreaParams } from '../area';

export async function generateMetadata({ params }: AreaParams): Promise<Metadata> {
  return { title: AREAS[await readArea(params)].requests };
}

const pathOf = (area: Area) => `/admin/${area}/requests`;
const PAGE_SIZE = 25;

const TABS: { value: RequestTab; label: string }[] = [
  { value: 'open', label: 'All open' },
  ...REQUEST_STATUSES,
  { value: 'all', label: 'All' },
];

export default async function RequestsPage({ params, searchParams }: AreaParams & { searchParams: Promise<RawQuery> }) {
  await requireUser();
  const area = await readArea(params);
  const query = await searchParams;
  const filters = readRequestFilters(query, area);
  const path = pathOf(area);
  const board = query.view === 'board';
  const shared = requestQuery(filters);

  return (
    <>
      <PageHeader
        title={AREAS[area].requests}
        actions={
          <>
            <FilterTabs
              label="View"
              items={[
                { label: 'List', href: withQuery(path, shared), active: !board },
                { label: 'Pipeline', href: withQuery(path, { ...shared, status: null, view: 'board' }), active: board },
              ]}
            />
            {/* A plain link: prefetching it would run the export. */}
            <a
              href={withQuery('/admin/requests/export', { area, ...shared, ...(board && { status: 'all' }) })}
              className="crm-btn-secondary"
            >
              <Download aria-hidden className="h-4 w-4" />
              Export CSV
            </a>
            <Link href={`${path}/new`} className="crm-btn-primary">
              <Plus aria-hidden className="h-4 w-4" />
              Add {AREAS[area].request.toLowerCase()}
            </Link>
          </>
        }
      />
      <Filters area={area} filters={filters} board={board} />
      {board ? <Pipeline area={area} filters={filters} /> : <List area={area} filters={filters} page={parseId(query.page) ?? 1} />}
    </>
  );
}

const hasFilters = (f: RequestFilters) => Boolean(f.q || f.type || f.source || f.only24h);

const clearHref = (area: Area, f: RequestFilters, board: boolean) =>
  withQuery(pathOf(area), board ? { view: 'board' } : { status: requestQuery(f).status });

function Filters({ area, filters, board }: { area: Area; filters: RequestFilters; board: boolean }) {
  const { status } = requestQuery(filters);
  const services = servicesIn(area);
  return (
    <Form
      // The inputs keep what was typed, so start afresh when the filters change through a link.
      key={JSON.stringify([filters, board])}
      action={pathOf(area)}
      role="search"
      aria-label="Filter requests"
      className="mb-4 flex flex-wrap items-center gap-2"
    >
      {board && <input type="hidden" name="view" value="board" />}
      {!board && status && <input type="hidden" name="status" value={status} />}
      <div className="w-full sm:w-72">
        <Input
          type="search"
          name="q"
          defaultValue={filters.q}
          maxLength={100}
          aria-label="Search name, company, email, phone, message or reference"
          placeholder="Name, phone, email or R-0042"
        />
      </div>
      {services.length > 1 && (
        <Select
          name="type"
          aria-label="Service"
          placeholder="Any service"
          options={services}
          defaultValue={filters.type ?? ''}
          className="w-[calc(50%-0.25rem)] sm:w-40"
        />
      )}
      <Select
        name="source"
        aria-label="Source"
        placeholder="Any source"
        options={REQUEST_SOURCES}
        defaultValue={filters.source ?? ''}
        className="w-[calc(50%-0.25rem)] sm:w-40"
      />
      {area === 'web' && (
        <Checkbox
          name="h24"
          value="1"
          defaultChecked={filters.only24h}
          label="24-hour only"
          className="h-10 items-center px-1 [&>input]:mt-0"
        />
      )}
      <button type="submit" className="crm-btn-secondary h-10">
        Apply
      </button>
      {hasFilters(filters) && (
        <Link href={clearHref(area, filters, board)} className="crm-btn-ghost h-10">
          Clear filters
        </Link>
      )}
    </Form>
  );
}

async function List({ area, filters, page: wanted }: { area: Area; filters: RequestFilters; page: number }) {
  const counts = await countRequests(filters);
  const total = counts[filters.status];
  const page = Math.min(wanted, Math.max(1, Math.ceil(total / PAGE_SIZE)));
  const rows = total ? await listRequests(filters, page, PAGE_SIZE) : [];
  const shared = requestQuery(filters);
  const path = pathOf(area);

  return (
    <>
      <div className="mb-4">
        <FilterTabs
          label="Status"
          items={TABS.map((tab) => ({
            label: tab.label,
            href: withQuery(path, { ...shared, status: tab.value === 'open' ? null : tab.value }),
            active: tab.value === filters.status,
            count: counts[tab.value],
          }))}
        />
      </div>
      <div className="crm-panel">
        {rows.length ? <RequestTable area={area} rows={rows} /> : <NoRequests area={area} filters={filters} all={counts.all} />}
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} path={path} query={shared} />
      </div>
    </>
  );
}

function NoRequests({ area, filters, all }: { area: Area; filters: RequestFilters; all: number }) {
  const names = AREAS[area].requests.toLowerCase();
  if (hasFilters(filters)) {
    return (
      <EmptyState
        title="No requests match"
        action={
          <Link href={clearHref(area, filters, false)} className="crm-btn-secondary">
            Clear filters
          </Link>
        }
      >
        {all > 0 ? `${all} ${all === 1 ? 'matches' : 'match'} with another status.` : 'Try fewer words or another filter.'}
      </EmptyState>
    );
  }
  if (all === 0) {
    return (
      <EmptyState
        title={`No ${names} yet`}
        action={
          <Link href={`${pathOf(area)}/new`} className="crm-btn-secondary">
            Add a {AREAS[area].request.toLowerCase()}
          </Link>
        }
      >
        {area === 'printing' ? '3D printing requests' : 'Requests'} from the website show up here by themselves. Add the ones that reach
        you by phone or WhatsApp.
      </EmptyState>
    );
  }
  const label = filters.status === 'open' ? 'open' : labelOf(REQUEST_STATUSES, filters.status).toLowerCase();
  return (
    <EmptyState
      title={filters.status === 'proposal' ? `No ${names} with a proposal sent` : `No ${label} ${names}`}
      action={
        <Link href={withQuery(pathOf(area), { status: 'all' })} className="crm-btn-secondary">
          Show all {names}
        </Link>
      }
    />
  );
}

async function Pipeline({ area, filters }: { area: Area; filters: RequestFilters }) {
  const path = pathOf(area);
  const data = await requestBoard(filters);
  const shared = requestQuery(filters);
  const columns = data.map(
    ({ status, rows, count, totals }): BoardColumn => ({
      status,
      count,
      totals,
      closed: !isOpenStatus(status),
      note: isOpenStatus(status) ? undefined : `Last ${BOARD_CLOSED_DAYS} days`,
      listHref: withQuery(path, { ...shared, status }),
      cards: rows.map((r) => ({
        id: r.id,
        name: r.name,
        company: r.company,
        href: `${path}/${r.id}`,
        about: area === 'printing' ? requestPrintSummary(parseExtra(r.extra)) : labelOf(SERVICE_TYPES, r.type),
        is24h: r.is_24h === 1,
        hasProject: r.project_id !== null,
        value: toCents(r.estimated_value),
        currency: r.currency,
        followUp: followUpLabel(r.follow_up_at, r.status),
        age: formatRelative(r.created_at),
        received: formatDateTime(r.created_at),
        createdAt: r.created_at.getTime(),
      })),
    })
  );

  if (data.every((column) => column.count === 0)) {
    return (
      <div className="crm-panel">
        {hasFilters(filters) ? (
          <EmptyState
            title="No requests match"
            action={
              <Link href={clearHref(area, filters, true)} className="crm-btn-secondary">
                Clear filters
              </Link>
            }
          >
            Older won and lost requests are in the list.
          </EmptyState>
        ) : (
          <EmptyState
            title="Nothing in the pipeline"
            action={
              <Link href={`${path}/new`} className="crm-btn-secondary">
                Add a {AREAS[area].request.toLowerCase()}
              </Link>
            }
          >
            Open requests appear here, with those won or lost in the last {BOARD_CLOSED_DAYS} days.
          </EmptyState>
        )}
      </div>
    );
  }
  return <Board columns={columns} convertLabel={`Create client and ${AREAS[area].project.toLowerCase()}`} />;
}
