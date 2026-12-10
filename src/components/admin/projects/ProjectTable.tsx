import Link from '@/components/admin/Link';
import { AREAS, areaOf, projectHref, statusesIn, type Area } from '@/lib/crm/areas';
import { PRIORITIES, OPEN_PROJECT_STATUSES, SERVICE_TYPES, labelOf, projectRef } from '@/lib/crm/constants';
import { formatDate, formatDateTime, today } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { printSummary } from '@/lib/crm/print';
import type { Project } from '@/server/projects';
import { Badge, StatusBadge, TableScroll } from '../ui';
import { describeDeadline } from './deadline';

/** The 24-hour badge, and the priority while it matters. */
export function ProjectBadges({ project }: { project: Project }) {
  const pressing = OPEN_PROJECT_STATUSES.includes(project.status) && ['high', 'urgent'].includes(project.priority);
  return (
    <>
      {project.is_24h === 1 && <Badge tone="accent">24-hour</Badge>}
      {pressing && <StatusBadge options={PRIORITIES} value={project.priority} />}
    </>
  );
}

function Deadline({ project, now }: { project: Project; now: Date }) {
  if (project.completed_at) return <>Completed {formatDate(today(project.completed_at))}</>;
  if (!project.deadline_at) return <span className="text-zinc-400">No deadline</span>;
  if (!OPEN_PROJECT_STATUSES.includes(project.status)) return <>{formatDate(today(project.deadline_at))}</>;
  const { text, overdue } = describeDeadline(project.deadline_at, now);
  return (
    <>
      <span className={overdue ? 'block font-medium text-rose-300' : 'block'}>{text}</span>
      <span className="block text-[13px] text-zinc-400">{formatDateTime(project.deadline_at)}</span>
    </>
  );
}

function TaskProgress({ done, total }: { done: number; total: number }) {
  if (!total) return <span className="text-zinc-400">No tasks</span>;
  return (
    <>
      <span className="whitespace-nowrap tabular-nums">
        {done} of {total} done
      </span>
      <span aria-hidden className="mt-1.5 block h-1 w-24 overflow-hidden rounded-full bg-white/10">
        <span className="block h-full rounded-full bg-emerald-400" style={{ width: `${(done / total) * 100}%` }} />
      </span>
    </>
  );
}

/** Used by the list of each area and by a client's page. That one shows both areas, with fewer columns and without the client. */
export function ProjectTable({
  projects,
  now,
  area,
  showBudget,
}: {
  projects: Project[];
  now: Date;
  /** Null on a client's page. */
  area: Area | null;
  /** Owners only. */
  showBudget: boolean;
}) {
  return (
    <TableScroll label={area ? AREAS[area].projects : 'Projects and print orders'}>
      <table className="crm-table">
        <thead>
          <tr>
            <th scope="col">{area ? AREAS[area].project : 'Name'}</th>
            <th scope="col" className="hidden lg:table-cell">
              {area === 'printing' ? 'Quantity and size' : 'Service'}
            </th>
            <th scope="col">Status</th>
            <th scope="col" className="hidden sm:table-cell">
              Deadline
            </th>
            {area && (
              <>
                <th scope="col" className="hidden md:table-cell">
                  Tasks
                </th>
                <th scope="col" className="hidden xl:table-cell">
                  Assigned to
                </th>
              </>
            )}
            {showBudget && (
              <th scope="col" className="num hidden md:table-cell">
                Budget
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => (
            <tr key={project.id}>
              <td className="min-w-[9rem]">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Link
                    href={projectHref(project)}
                    dir="auto"
                    className="min-w-0 break-words text-start font-medium text-white underline-offset-4 hover:underline"
                  >
                    {project.name}
                  </Link>
                  <ProjectBadges project={project} />
                </span>
                <span className="mt-0.5 block break-words text-[13px] text-zinc-400">
                  {projectRef(project.id)}
                  {area && (
                    <>
                      {' · '}
                      <bdi>{project.client_name}</bdi>
                    </>
                  )}
                </span>
                {/* The deadline has no column of its own on a phone. */}
                <span className="mt-1 block text-[13px] sm:hidden">
                  <Deadline project={project} now={now} />
                </span>
              </td>
              {area === 'printing' ? (
                <td className="hidden max-w-[14rem] break-words lg:table-cell">{printSummary(project.print_quantity, project.print_size)}</td>
              ) : (
                <td className="hidden whitespace-nowrap lg:table-cell">{labelOf(SERVICE_TYPES, project.type)}</td>
              )}
              <td>
                <StatusBadge options={statusesIn(areaOf(project.type))} value={project.status} />
              </td>
              <td className="hidden whitespace-nowrap sm:table-cell">
                <Deadline project={project} now={now} />
              </td>
              {area && (
                <>
                  <td className="hidden md:table-cell">
                    <TaskProgress done={project.tasks_done} total={project.tasks_total} />
                  </td>
                  <td className="hidden xl:table-cell">
                    {project.assignee_name ? <bdi>{project.assignee_name}</bdi> : <span className="text-zinc-400">Nobody</span>}
                  </td>
                </>
              )}
              {showBudget && (
                <td className="num hidden whitespace-nowrap md:table-cell">
                  {project.budget === null ? (
                    <span className="text-zinc-400">Not set</span>
                  ) : (
                    formatMoney(toCents(project.budget), project.currency, { compact: true })
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </TableScroll>
  );
}
