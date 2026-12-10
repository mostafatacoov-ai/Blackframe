import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { Download } from 'lucide-react';
import { ListSearch } from '@/components/admin/clients/ListSearch';
import { Combobox, Select } from '@/components/admin/form';
import { ProjectTable } from '@/components/admin/projects/ProjectTable';
import { EmptyState, FilterTabs, PageHeader, Pagination, Panel, withQuery } from '@/components/admin/ui';
import { AREAS, servicesIn, statusesIn } from '@/lib/crm/areas';
import { hasPermission } from '@/lib/crm/permissions';
import { requireUser } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { clientChoices } from '@/server/lookups';
import { listProjects, projectCounts, projectFilter } from '@/server/projects';
import { readArea, type AreaParams } from '../area';

export async function generateMetadata({ params }: AreaParams): Promise<Metadata> {
  return { title: AREAS[await readArea(params)].projects };
}

const PAGE_SIZE = 50;

export default async function ProjectsPage({
  params: route,
  searchParams,
}: AreaParams & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const isOwner = hasPermission(user, 'finance');
  const area = await readArea(route);
  const path = `/admin/${area}/projects`;
  const one = AREAS[area].project.toLowerCase();
  const many = AREAS[area].projects.toLowerCase();
  const services = servicesIn(area);
  const params = await searchParams;
  const filter = projectFilter(params, area);
  const narrowed = Boolean(filter.q || filter.type || filter.clientId);
  // Open projects are the default, so they stay out of the address.
  const query = {
    status: filter.status === 'open' ? '' : filter.status,
    q: filter.q,
    type: filter.type ?? '',
    client: filter.clientId ? String(filter.clientId) : '',
  };

  const [counts, clients] = await Promise.all([projectCounts(filter), clientChoices()]);
  const total = counts[filter.status];
  const page = Math.min(parseId(params.page) ?? 1, Math.max(1, Math.ceil(total / PAGE_SIZE)));
  const projects = total
    ? await listProjects(filter, { withMoney: isOwner, page: { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE } })
    : [];

  const tab = (value: typeof filter.status, label: string) => ({
    label,
    href: withQuery(path, { ...query, status: value === 'open' ? '' : value }),
    active: filter.status === value,
    count: counts[value],
  });

  return (
    <>
      <PageHeader
        title={AREAS[area].projects}
        actions={
          <>
            {total > 0 && (
              // A plain link: next/link would fetch the file ahead of time.
              <a href={withQuery('/admin/projects/export', { area, ...query })} className="crm-btn-secondary">
                <Download aria-hidden className="h-4 w-4" />
                Export CSV
              </a>
            )}
            <Link href={withQuery(`${path}/new`, { client: query.client })} className="crm-btn-primary">
              New {one}
            </Link>
          </>
        }
      />

      <div className="mb-4 space-y-3">
        <FilterTabs
          label="Status"
          items={[tab('open', 'Open'), ...statusesIn(area).map((s) => tab(s.value, s.label)), tab('all', 'All')]}
        />
        <ListSearch
          path={path}
          q={filter.q}
          placeholder={area === 'printing' ? 'Search order or client' : 'Search project or client'}
          keep={{ status: query.status }}
          filters={`${query.type}|${query.client}`}
          clearHref={narrowed && withQuery(path, { status: query.status })}
        >
          {services.length > 1 && (
            <Select
              name="type"
              aria-label="Service"
              options={services}
              placeholder="All services"
              defaultValue={query.type}
              className="w-44"
            />
          )}
          <div className="w-56">
            <Combobox name="client" aria-label="Client" options={clients} defaultValue={query.client} placeholder="All clients" />
          </div>
        </ListSearch>
      </div>

      <Panel flush>
        {projects.length > 0 ? (
          <>
            <ProjectTable projects={projects} now={new Date()} area={area} showBudget={isOwner} />
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} path={path} query={query} />
          </>
        ) : narrowed ? (
          <EmptyState
            title={`No ${many} match`}
            action={
              <Link href={withQuery(path, { status: 'all' })} className="crm-btn-secondary">
                Show all {many}
              </Link>
            }
          >
            {counts.all > 0 ? 'There are matches under another status.' : 'Try other words or fewer filters.'}
          </EmptyState>
        ) : counts.all > 0 ? (
          <EmptyState
            title={filter.status === 'open' ? `No open ${many}` : `No ${many} with this status`}
            action={
              <Link href={withQuery(path, { status: 'all' })} className="crm-btn-secondary">
                Show all {many}
              </Link>
            }
          />
        ) : (
          <EmptyState
            title={`No ${many} yet`}
            action={
              <Link href={`/admin/${area}/requests`} className="crm-btn-secondary">
                Open {AREAS[area].requests.toLowerCase()}
              </Link>
            }
          >
            Start one with the New {one} button, or turn a won request into one.
          </EmptyState>
        )}
      </Panel>
    </>
  );
}
