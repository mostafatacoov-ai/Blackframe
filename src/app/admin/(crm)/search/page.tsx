import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import type { ReactNode } from 'react';
import { ListSearch } from '@/components/admin/clients/ListSearch';
import { describeDue } from '@/components/admin/tasks/due';
import { Badge, EmptyState, PageHeader, Panel, StatusBadge, withQuery } from '@/components/admin/ui';
import {
  CLIENT_STATUSES,
  DEPARTMENTS,
  EMPLOYEE_STATUSES,
  INVOICE_STATUSES,
  REQUEST_STATUSES,
  SERVICE_TYPES,
  TASK_STATUSES,
  employeeRef,
  labelOf,
  projectRef,
  requestRef,
} from '@/lib/crm/constants';
import { AREAS, areaOf, projectHref, requestHref, statusesIn, type Area } from '@/lib/crm/areas';
import { formatDate, formatRelative } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { hasPermission, type Permissions } from '@/lib/crm/permissions';
import { requireUser } from '@/server/auth/session';
import { MIN_SEARCH_LENGTH, searchEverything } from '@/server/search';

export const metadata: Metadata = { title: 'Search' };

const PATH = '/admin/search';

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const user = await requireUser();
  const { q: raw } = await searchParams;
  const q = typeof raw === 'string' ? raw.trim().slice(0, 100) : '';
  const canFinance = hasPermission(user, 'finance');

  return (
    <>
      <PageHeader title="Search" />
      <div className="max-w-4xl">
        <div className="mb-5">
          <ListSearch path={PATH} q={q} placeholder="Name, phone, email, R-0042, P-0012 or E-0001" clearHref={q && PATH} />
        </div>
        {Array.from(q).length < MIN_SEARCH_LENGTH ? (
          <p className="text-sm text-zinc-400">
            Type at least {MIN_SEARCH_LENGTH} characters to search across the CRM sections you have access to.
          </p>
        ) : (
          <Results q={q} userId={user.id} permissions={user.permissions} canFinance={canFinance} />
        )}
      </div>
    </>
  );
}

async function Results({
  q,
  userId,
  permissions,
  canFinance,
}: {
  q: string;
  userId: number;
  permissions: Permissions;
  canFinance: boolean;
}) {
  const { requests, clients, projects, tasks, invoices, employees } = await searchEverything(q, { userId, permissions });
  const now = new Date();
  const requestTotal = requests.totals.web + requests.totals.printing;
  const projectTotal = projects.totals.web + projects.totals.printing;
  const taskTotal = tasks.open + tasks.done;

  if (!requestTotal && !clients.total && !projectTotal && !taskTotal && !invoices?.total && !employees?.total) {
    return (
      <div className="crm-panel">
        <EmptyState title="Nothing found">
          Try part of a name, the last digits of a phone number, or a reference such as R-0042 or P-0012.
          {canFinance && ' Invoice numbers work too.'}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Group
        title="Requests"
        total={requestTotal}
        links={areaLinks('requests', requests.totals, requests.q)}
      >
        {requests.rows.map((r) => (
          <Result
            key={r.id}
            href={requestHref(r)}
            title={r.name}
            details={[requestRef(r.id), labelOf(SERVICE_TYPES, r.type), r.company, formatRelative(r.created_at, now)]}
            badges={
              <>
                {r.is_24h === 1 && <Badge tone="accent">24-hour</Badge>}
                <StatusBadge options={REQUEST_STATUSES} value={r.status} />
              </>
            }
          />
        ))}
      </Group>

      <Group title="Clients" total={clients.total} links={[{ href: withQuery('/admin/clients', { q: clients.q }), label: 'See all' }]}>
        {clients.rows.map((c) => (
          <Result
            key={c.id}
            href={`/admin/clients/${c.id}`}
            title={c.name}
            details={[c.company, c.phone, c.email]}
            badges={<StatusBadge options={CLIENT_STATUSES} value={c.status} />}
          />
        ))}
      </Group>

      <Group
        title="Projects and print orders"
        total={projectTotal}
        links={areaLinks('projects', projects.totals, projects.q)}
      >
        {projects.rows.map((p) => (
          <Result
            key={p.id}
            href={projectHref(p)}
            title={p.name}
            details={[projectRef(p.id), p.client_name, labelOf(SERVICE_TYPES, p.type)]}
            badges={
              <>
                {p.is_24h === 1 && <Badge tone="accent">24-hour</Badge>}
                <StatusBadge options={statusesIn(areaOf(p.type))} value={p.status} />
              </>
            }
          />
        ))}
      </Group>

      <Group
        title="Tasks"
        total={taskTotal}
        links={[
          // The task page shows open and finished tasks apart.
          ...(tasks.open ? [{ href: withQuery('/admin/tasks', { who: 'all', q: tasks.q }), label: tasks.done ? 'See open' : 'See all' }] : []),
          ...(tasks.done
            ? [{ href: withQuery('/admin/tasks', { who: 'all', view: 'done', q: tasks.q }), label: tasks.open ? 'See done' : 'See all' }]
            : []),
        ]}
      >
        {tasks.rows.map((t) => (
          <Result
            key={t.id}
            href={`/admin/tasks/${t.id}/edit`}
            title={t.title}
            details={[
              t.project_name ?? t.client_name ?? t.request_name,
              t.status !== 'done' && t.due_at ? describeDue(t.due_at, now).text : null,
              t.assignee_name,
            ]}
            badges={<StatusBadge options={TASK_STATUSES} value={t.status} />}
          />
        ))}
      </Group>

      {invoices && (
        <Group
          title="Invoices"
          total={invoices.total}
          links={[{ href: withQuery('/admin/finance/invoices', { q: invoices.q }), label: 'See all' }]}
        >
          {invoices.rows.map((i) => (
            <Result
              key={i.id}
              href={`/admin/finance/invoices/${i.id}`}
              title={i.number}
              details={[i.client_name, formatDate(i.issue_date), formatMoney(toCents(i.total), i.currency)]}
              badges={<StatusBadge options={INVOICE_STATUSES} value={i.status} />}
            />
          ))}
        </Group>
      )}

      {employees && (
        <Group
          title="Employees"
          total={employees.total}
          links={[{ href: withQuery('/admin/hr', { q: employees.q }), label: 'See all' }]}
        >
          {employees.rows.map((e) => (
            <Result
              key={e.id}
              href={`/admin/hr/${e.id}`}
              title={e.name}
              details={[employeeRef(e.id), e.job_title, labelOf(DEPARTMENTS, e.department), e.phone]}
              badges={<StatusBadge options={EMPLOYEE_STATUSES} value={e.status} />}
            />
          ))}
        </Group>
      )}
    </div>
  );
}

/** To the lists that show the same matches, one for each area that has any. */
const areaLinks = (page: 'requests' | 'projects', totals: Record<Area, number>, q: string) =>
  (['web', 'printing'] as const)
    .filter((area) => totals[area])
    .map((area) => ({ href: withQuery(`/admin/${area}/${page}`, { status: 'all', q }), label: `See all in ${AREAS[area].label}` }));

/** Nothing at all when there are no matches: the other groups are what people came for. */
function Group({
  title,
  total,
  links,
  children,
}: {
  title: string;
  total: number;
  links: { href: string; label: string }[];
  children: ReactNode;
}) {
  if (!total) return null;
  return (
    <Panel
      title={`${title} (${total})`}
      flush
      actions={links.map((link) => (
        <Link key={link.href} href={link.href} className="crm-link text-[13px]">
          {link.label}
          <span className="sr-only"> {title.toLowerCase()}</span>
        </Link>
      ))}
    >
      <ul className="divide-y divide-white/[0.05]">{children}</ul>
    </Panel>
  );
}

function Result({ href, title, details, badges }: { href: string; title: string; details: (string | null)[]; badges: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-5">
      <div className="min-w-0 flex-1 basis-60">
        <Link href={href} dir="auto" className="block break-words text-left text-sm font-medium text-white underline-offset-4 hover:underline">
          {title}
        </Link>
        <p className="mt-0.5 break-words text-[13px] text-zinc-400">
          {details.filter(Boolean).map((detail, i) => (
            <span key={i}>
              {i > 0 && ' · '}
              <bdi>{detail}</bdi>
            </span>
          ))}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{badges}</div>
    </li>
  );
}
