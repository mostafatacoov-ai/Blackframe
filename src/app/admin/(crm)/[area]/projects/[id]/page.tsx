import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { notFound, redirect } from 'next/navigation';
import { WebLink } from '@/components/admin/clients/WebLink';
import { Countdown } from '@/components/admin/projects/Countdown';
import { describeDeadline } from '@/components/admin/projects/deadline';
import { ProjectMoney } from '@/components/admin/projects/ProjectMoney';
import { ProjectBadges } from '@/components/admin/projects/ProjectTable';
import { StatusControl } from '@/components/admin/projects/StatusControl';
import { LinkedTasks } from '@/components/admin/tasks/LinkedTasks';
import { Timeline } from '@/components/admin/Timeline';
import { Badge, Details, Notice, PageHeader, Panel } from '@/components/admin/ui';
import { AREAS, areaOf, projectHref, requestHref } from '@/lib/crm/areas';
import { OPEN_PROJECT_STATUSES, PRIORITIES, SERVICE_TYPES, labelOf, projectRef, requestRef } from '@/lib/crm/constants';
import { formatDate, formatDateTime, today } from '@/lib/crm/dates';
import { PRINT_FIELDS } from '@/lib/crm/print';
import { hasPermission } from '@/lib/crm/permissions';
import { requireUser } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { getProject, originRequests, type Project } from '@/server/projects';
import { readArea, type RecordParams } from '../../area';

export async function generateMetadata({ params }: RecordParams): Promise<Metadata> {
  const user = await requireUser();
  const area = await readArea(params);
  const id = parseId((await params).id);
  const project = id ? await getProject(id, hasPermission(user, 'finance')) : null;
  if (!project || areaOf(project.type) !== area) return { title: 'Project' };
  return { title: project.name };
}

export default async function ProjectPage({ params }: RecordParams) {
  const user = await requireUser();
  const area = await readArea(params);
  const isOwner = hasPermission(user, 'finance');
  const id = parseId((await params).id);
  const project = id ? await getProject(id, isOwner) : null;
  if (!project) notFound();
  if (areaOf(project.type) !== area) redirect(projectHref(project));

  const requests = await originRequests(project.id);
  const now = new Date();
  const isOpen = OPEN_PROJECT_STATUSES.includes(project.status);
  const deadline = project.deadline_at && isOpen ? describeDeadline(project.deadline_at, now) : null;
  const editHref = `${projectHref(project)}/edit`;

  return (
    <>
      <PageHeader
        title={project.name}
        back={{ href: `/admin/${area}/projects`, label: AREAS[area].projects }}
        badges={
          <>
            <Badge>{projectRef(project.id)}</Badge>
            <ProjectBadges project={project} />
          </>
        }
        description={
          <>
            For{' '}
            <Link href={`/admin/clients/${project.client_id}`} className="crm-link">
              <bdi>{project.client_name}</bdi>
            </Link>
            {project.client_company && (
              <>
                , <bdi>{project.client_company}</bdi>
              </>
            )}
          </>
        }
        actions={
          <>
            <StatusControl area={area} id={project.id} status={project.status} />
            <Link href={editHref} className="crm-btn-secondary">
              Edit
            </Link>
          </>
        }
      />

      {project.is_24h === 1 && isOpen && (
        <div className="mb-5">
          {project.deadline_at ? (
            <Panel>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <Countdown deadline={project.deadline_at.getTime()} now={now.getTime()} />
                <span className="text-sm text-zinc-300">Deadline: {formatDateTime(project.deadline_at)}</span>
              </div>
            </Panel>
          ) : (
            <Notice
              tone="warning"
              title="This 24-hour project has no deadline"
              action={
                <Link href={editHref} className="crm-btn-secondary">
                  Set the deadline
                </Link>
              }
            />
          )}
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-5">
          {area === 'printing' && <PrintTicketPanel project={project} editHref={editHref} />}
          {project.description && (
            <Panel title="Description">
              <p dir="auto" className="whitespace-pre-wrap break-words text-start text-sm leading-relaxed text-zinc-200">
                {project.description}
              </p>
            </Panel>
          )}
          {hasPermission(user, 'tasks') && <LinkedTasks link={{ kind: 'project', id: project.id }} />}
          {isOwner && <ProjectMoney project={project} />}
        </div>

        <div className="min-w-0 space-y-5">
          <Panel title="Details">
            <Details
              rows={[
                ['Service', labelOf(SERVICE_TYPES, project.type)],
                ['Priority', labelOf(PRIORITIES, project.priority)],
                ['Assigned to', project.assignee_name ?? <span className="text-zinc-400">Nobody yet</span>],
                ['Start date', formatDate(project.start_date)],
                [
                  'Deadline',
                  project.deadline_at ? (
                    <>
                      {formatDateTime(project.deadline_at)}
                      {deadline && (
                        <span className={deadline.overdue ? 'block font-medium text-rose-300' : 'block text-zinc-400'}>
                          {deadline.text}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-zinc-400">Not set</span>
                  ),
                ],
                ['Completed', formatDateTime(project.completed_at)],
                ['Website', project.url && <WebLink url={project.url} />],
                [
                  'Came from',
                  requests.length
                    ? requests.map((request) => (
                        <Link key={request.id} href={requestHref(request)} className="crm-link block">
                          {requestRef(request.id)}, <bdi>{request.name}</bdi>
                        </Link>
                      ))
                    : null,
                ],
                ['Created', formatDate(today(project.created_at))],
              ]}
            />
          </Panel>

          <Timeline entity="project" entityId={project.id} />
        </div>
      </div>
    </>
  );
}

/** What has to be printed, and how: for whoever stands at the printer. */
function PrintTicketPanel({ project, editHref }: { project: Project; editHref: string }) {
  const filled = PRINT_FIELDS.filter((f) => project[f.name]);
  return (
    <Panel
      title="Print details"
      actions={
        <Link href={editHref} className="crm-btn-ghost">
          {filled.length ? 'Edit' : 'Add details'}
        </Link>
      }
    >
      {filled.length ? (
        <Details rows={filled.map(({ name, label }) => [label, <PrintValue key={name} value={project[name] ?? ''} />])} />
      ) : (
        <p className="text-sm text-zinc-400">Nothing filled in yet: the file, quantity, size, resin and finish go here.</p>
      )}
    </Panel>
  );
}

function PrintValue({ value }: { value: string }) {
  if (!/^https?:\/\/\S+$/i.test(value)) return value;
  return (
    <a href={value} target="_blank" rel="noreferrer noopener" className="crm-link break-all">
      {value}
    </a>
  );
}
