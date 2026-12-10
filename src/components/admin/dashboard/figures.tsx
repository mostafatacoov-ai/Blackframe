import Link from '@/components/admin/Link';
import { Fragment, type ReactNode } from 'react';
import { AREAS, type Area } from '@/lib/crm/areas';
import { REQUEST_SOURCES, REQUEST_STATUSES, labelOf } from '@/lib/crm/constants';
import { formatMonth, monthStart, today } from '@/lib/crm/dates';
import { moneyEntries, type MoneyByCurrency } from '@/lib/crm/money';
import { REPORT_DAYS, type Dashboard } from '@/server/dashboard';
import { MoneyList, Panel, Stat } from '../ui';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/* ---------------------------------------------------------------- Tiles */

/** Amounts are wider than counts: smaller type, and a full row on a phone. */
function MoneyTile({ totals, ...tile }: { totals: MoneyByCurrency; label: string; hint: string; href: string; tone?: 'danger' }) {
  return (
    <div className="col-span-2 grid sm:col-span-1">
      <Stat
        {...tile}
        value={
          <span className="block text-xl">
            <MoneyList totals={totals} />
          </span>
        }
      />
    </div>
  );
}

export function Tiles({ data, now }: { data: Dashboard; now: Date }) {
  const { newRequests, projects, money, hr, areas } = data;
  const late = money !== null && moneyEntries(money.overdue).length > 0;
  const visibleAreas = (['web', 'printing'] as const).filter((area) => areas[area]);
  return (
    <section aria-label="Figures" className="space-y-3">
      {visibleAreas.length > 0 && newRequests && projects && (
        <div className={`grid grid-cols-2 gap-3 ${visibleAreas.length === 2 ? 'lg:grid-cols-4' : 'lg:grid-cols-2'}`}>
          {visibleAreas.map((area) => (
            <Fragment key={area}>
              <Stat
                label={`${AREAS[area].requests}, last 7 days`}
                value={newRequests[area].recent}
                hint={`${newRequests[area].earlier} in the 7 days before`}
                href={`/admin/${area}/requests?status=all`}
              />
              <Stat
                label={`Open ${AREAS[area].projects.toLowerCase()}`}
                value={projects[area].total}
                hint={projects[area].onHold ? `${projects[area].onHold} of them on hold` : 'None on hold'}
                href={`/admin/${area}/projects`}
              />
            </Fragment>
          ))}
        </div>
      )}
      {hr && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Active employees" value={hr.activeEmployees} hint={`${hr.totalEmployees} total profiles`} href="/admin/hr" />
          <Stat
            label="Present today"
            value={hr.presentToday}
            hint={hr.loggedToday ? `${hr.loggedToday} logged today` : 'No attendance logged today'}
            href="/admin/hr/attendance"
            tone={hr.presentToday > 0 ? 'success' : undefined}
          />
          <Stat
            label="Pending leaves"
            value={hr.pendingLeaves}
            hint={hr.pendingLeaves ? 'Waiting for approval' : 'None waiting'}
            href="/admin/hr/leaves?status=pending"
            tone={hr.pendingLeaves > 0 ? 'warning' : undefined}
          />
          <Stat label="CRM users" value={hr.activeUsers} hint="Active sign-in accounts" href="/admin/settings/team" />
        </div>
      )}
      {money && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <MoneyTile
            label="Received this month"
            totals={money.received}
            hint={formatMonth(monthStart(today(now)))}
            href="/admin/finance/payments"
          />
          <MoneyTile label="Outstanding" totals={money.outstanding} hint="Left to pay on sent invoices" href="/admin/finance/invoices" />
          <MoneyTile
            label="Overdue"
            totals={money.overdue}
            hint={late ? 'Past the due date' : 'Nothing is late'}
            href="/admin/finance/invoices?status=overdue"
            tone={late ? 'danger' : undefined}
          />
        </div>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- Bars */

interface BarRow {
  key: string;
  label: string;
  count: number;
  /** A second figure, in its own column. */
  detail: ReactNode;
  href?: string;
}

/**
 * Horizontal bars in one colour. It is a table, with every figure printed, so nothing depends on
 * seeing the bars or on hovering over them.
 */
function Bars({ rows, headings, caption }: { rows: BarRow[]; headings: [label: string, count: string, detail: string]; caption: string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="text-xs text-zinc-400">
          <th scope="col" className="pb-2 pe-4 text-start font-medium">
            {headings[0]}
          </th>
          <th scope="col" className="w-full pb-2 text-start font-medium">
            {headings[1]}
          </th>
          <th scope="col" className="whitespace-nowrap pb-2 ps-4 text-end font-medium">
            {headings[2]}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} className="group">
            <th scope="row" className="whitespace-nowrap py-1.5 pe-4 text-start font-normal text-zinc-200">
              {row.href ? (
                <Link href={row.href} className="underline-offset-4 hover:text-white hover:underline">
                  {row.label}
                </Link>
              ) : (
                row.label
              )}
            </th>
            <td className="border-s border-white/15 py-1.5">
              <span className="flex items-center gap-2">
                {row.count > 0 && (
                  <span
                    aria-hidden
                    className="h-4 min-w-[3px] rounded-e bg-[color:var(--crm-series-1)] transition-[filter] group-hover:brightness-125"
                    // The longest bar leaves room for its own number.
                    style={{ width: `calc((100% - 3rem) * ${row.count / max})` }}
                  />
                )}
                <span className={row.count ? 'tabular-nums text-zinc-100' : 'ps-2 tabular-nums text-zinc-400'}>{row.count}</span>
              </span>
            </td>
            <td className="whitespace-nowrap py-1.5 ps-4 text-end tabular-nums text-zinc-300">{row.detail}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const percent = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;

export function Pipeline({ area, data }: { area: Area; data: Dashboard }) {
  if (!data.pipeline || !data.closed) return null;
  const pipeline = data.pipeline[area];
  const closed = data.closed[area];
  const path = `/admin/${area}/requests`;
  const title = `Open ${AREAS[area].requests.toLowerCase()} by stage`;
  return (
    <Panel
      title={title}
      actions={
        <Link href={`${path}?view=board`} className="crm-link text-[13px]">
          Pipeline
        </Link>
      }
    >
      <Bars
        caption={`${title}, with their estimated value`}
        headings={['Stage', 'Requests', 'Estimated value']}
        rows={pipeline.stages.map(({ status, count, totals }) => ({
          key: status,
          label: labelOf(REQUEST_STATUSES, status),
          count,
          detail: count > 0 && <MoneyList totals={totals} empty="No estimate" />,
          href: `${path}?status=${status}`,
        }))}
      />
      {(pipeline.count > 0 || closed.closed > 0) && (
        <div className="mt-4 space-y-2 border-t border-[color:var(--crm-line)] pt-4 text-sm text-zinc-400">
          {pipeline.count > 0 && (
            <div className="flex justify-between gap-4">
              <p>
                <span className="font-medium text-white">{plural(pipeline.count, 'open request')}</span>
                {pipeline.withoutEstimate > 0 && `, ${pipeline.withoutEstimate} without an estimate`}
              </p>
              <p className="text-end font-medium text-white">
                <MoneyList totals={pipeline.totals} empty="" />
              </p>
            </div>
          )}
          {closed.closed > 0 && (
            <p>
              <span className="font-medium text-white">
                {closed.won} of {closed.closed} won
              </span>{' '}
              ({percent(closed.won, closed.closed)}) of the requests closed in the last {REPORT_DAYS} days
            </p>
          )}
        </div>
      )}
    </Panel>
  );
}

export function Sources({ sources }: { sources: Dashboard['sources'] }) {
  const total = sources.reduce((sum, s) => sum + s.count, 0);
  if (!total) return null;
  return (
    <Panel title={`Where requests come from, last ${REPORT_DAYS} days`} className="xl:col-span-2">
      <Bars
        caption={`Requests received in the last ${REPORT_DAYS} days, by source`}
        headings={['Source', 'Requests', 'Share']}
        rows={sources.map(({ source, count }) => ({
          key: source,
          label: labelOf(REQUEST_SOURCES, source),
          count,
          detail: percent(count, total),
        }))}
      />
    </Panel>
  );
}
