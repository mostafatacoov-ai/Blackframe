import Link from '@/components/admin/Link';
import type { ReactNode } from 'react';
import { Mail, Phone } from 'lucide-react';
import { setRequestStatus } from '@/app/admin/(crm)/requests/actions';
import { AREAS, areaOf, projectHref, requestHref, statusesIn } from '@/lib/crm/areas';
import { REQUEST_STATUSES, SERVICE_TYPES, labelOf, projectRef, requestRef } from '@/lib/crm/constants';
import { formatDateTime } from '@/lib/crm/dates';
import { telUrl, whatsappUrl } from '@/lib/crm/phone';
import { cn } from '@/lib/cn';
import { WhatsAppIcon } from '@/components/ui/icons';
import type { DueProject, Excerpt, FollowUp, WaitingRequest } from '@/server/dashboard';
import type { Task } from '@/server/tasks';
import { describeDeadline, formatDuration } from '../projects/deadline';
import { OneTimeButton } from '../requests/controls';
import { followUpLabel } from '../requests/follow-up';
import { mailtoUrl, whatsappGreeting } from '../requests/reply';
import { TaskList } from '../tasks/TaskList';
import { Badge, Panel, StatusBadge } from '../ui';

/** Links to the same page of both areas. */
const inBothAreas = (page: string) =>
  (['web', 'printing'] as const).map((area) => ({ href: `/admin/${area}/${page}`, label: AREAS[area].label }));

const ROW = 'flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-5';

/** A list that shows its first rows, with links to the rest. `empty` says what it means that there are none. */
function ExcerptPanel({
  title,
  list,
  empty,
  more,
  children,
}: {
  title: string;
  list: Excerpt<unknown>;
  empty: ReactNode;
  more: { href: string; label: string }[];
  children: ReactNode;
}) {
  return (
    <Panel
      title={list.total ? `${title} (${list.total})` : title}
      flush
      actions={more.map(({ href, label }) => (
        <Link key={href} href={href} className="crm-link ms-2 text-[13px]">
          {label}
        </Link>
      ))}
    >
      {list.total ? children : <p className="px-4 py-5 text-sm text-zinc-400 sm:px-5">{empty}</p>}
      {list.total > list.rows.length && (
        <p className="border-t border-[color:var(--crm-line)] px-4 py-2.5 text-[13px] text-zinc-400 sm:px-5">
          Showing {list.rows.length} of {list.total}.
        </p>
      )}
    </Panel>
  );
}

function RecordLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} dir="auto" className="min-w-0 break-words text-sm font-medium text-white underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}

/* ---------------------------------------------------------------- Requests without a reply */

export function WaitingRequests({ list, now, anyRequests }: { list: Excerpt<WaitingRequest>; now: Date; anyRequests: boolean }) {
  return (
    <ExcerptPanel
      title="Waiting for a first reply"
      list={list}
      more={inBothAreas('requests?status=new')}
      empty={
        anyRequests
          ? 'Every request has had a reply.'
          : 'No requests yet. The ones sent from the website show up here by themselves.'
      }
    >
      <ul className="divide-y divide-white/[0.05]">
        {list.rows.map((request) => (
          <WaitingRow key={request.id} request={request} now={now} />
        ))}
      </ul>
    </ExcerptPanel>
  );
}

function WaitingRow({ request, now }: { request: WaitingRequest; now: Date }) {
  const waiting = now.getTime() - request.created_at.getTime();
  return (
    <li className={ROW}>
      <div className="min-w-0 flex-1 basis-60">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <RecordLink href={requestHref(request)}>{request.name}</RecordLink>
          {request.is_24h === 1 && <Badge tone="accent">24-hour</Badge>}
        </p>
        <p className="mt-0.5 break-words text-[13px] text-zinc-400">
          {requestRef(request.id)} · {labelOf(SERVICE_TYPES, request.type)}
          {request.company && (
            <>
              {' · '}
              <bdi>{request.company}</bdi>
            </>
          )}
        </p>
        <p className={cn('mt-0.5 text-[13px] tabular-nums', waiting >= 24 * 3_600_000 ? 'text-rose-300' : 'text-zinc-300')}>
          <time dateTime={request.created_at.toISOString()} title={formatDateTime(request.created_at)}>
            Waiting {formatDuration(waiting)}
          </time>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ReplyButton request={request} />
        <OneTimeButton action={setRequestStatus} fields={{ id: request.id, status: 'contacted', from: 'new' }} className="crm-btn-ghost">
          Mark as contacted
          <span className="sr-only">
            : <bdi>{request.name}</bdi>
          </span>
        </OneTimeButton>
      </div>
    </li>
  );
}

/** WhatsApp, or the next best way to reach someone whose number doesn't work there. */
function ReplyButton({ request }: { request: WaitingRequest }) {
  const whatsapp = whatsappUrl(request.phone, whatsappGreeting(request));
  if (whatsapp) {
    return (
      <a
        href={whatsapp}
        target="_blank"
        rel="noreferrer noopener"
        aria-label={`WhatsApp: reply to ${request.name}`}
        className="crm-btn-whatsapp"
      >
        <WhatsAppIcon className="h-4 w-4" />
        WhatsApp
      </a>
    );
  }
  if (request.phone) {
    return (
      <a href={telUrl(request.phone)} aria-label={`Call ${request.name}`} className="crm-btn-secondary">
        <Phone aria-hidden className="h-4 w-4" />
        Call
      </a>
    );
  }
  if (request.email) {
    return (
      <a href={mailtoUrl(request.email, request)} aria-label={`Email ${request.name}`} className="crm-btn-secondary">
        <Mail aria-hidden className="h-4 w-4" />
        Email
      </a>
    );
  }
  return null;
}

/* ---------------------------------------------------------------- Deadlines */

export function Deadlines({ list, now }: { list: Excerpt<DueProject>; now: Date }) {
  return (
    <ExcerptPanel
      title="Deadlines"
      list={list}
      more={inBothAreas('projects')}
      empty="Nothing is late or due in the next 7 days."
    >
      <ul className="divide-y divide-white/[0.05]">
        {list.rows.map((project) => (
          <li key={project.id} className={ROW}>
            <div className="min-w-0 flex-1 basis-60">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <RecordLink href={projectHref(project)}>{project.name}</RecordLink>
                {project.is_24h === 1 && <Badge tone="accent">24-hour</Badge>}
              </p>
              <p className="mt-0.5 break-words text-[13px] text-zinc-400">
                {projectRef(project.id)} · {labelOf(SERVICE_TYPES, project.type)} · <bdi>{project.client_name}</bdi>
                {project.assignee_name && (
                  <>
                    {' · '}
                    <bdi>{project.assignee_name}</bdi>
                  </>
                )}
              </p>
              <Deadline deadline={project.deadline_at} now={now} />
            </div>
            <StatusBadge options={statusesIn(areaOf(project.type))} value={project.status} />
          </li>
        ))}
      </ul>
    </ExcerptPanel>
  );
}

function Deadline({ deadline, now }: { deadline: Date | null; now: Date }) {
  // Only 24-hour projects are listed without one.
  if (!deadline) return <p className="mt-0.5 text-[13px] text-amber-300">No deadline set</p>;
  const { text, overdue } = describeDeadline(deadline, now);
  return (
    <p className="mt-0.5 text-[13px] text-zinc-400">
      <span className={overdue ? 'text-rose-300' : 'text-zinc-300'}>{text}</span>
      {' · '}
      {formatDateTime(deadline)}
    </p>
  );
}

/* ---------------------------------------------------------------- Follow-ups and tasks */

export function FollowUps({ list }: { list: Excerpt<FollowUp> }) {
  return (
    <ExcerptPanel
      title="Follow-ups due"
      list={list}
      more={inBothAreas('requests')}
      empty="No follow-ups are due today. Set a date on a request to be reminded here."
    >
      <ul className="divide-y divide-white/[0.05]">
        {list.rows.map((request) => (
          <FollowUpRow key={request.id} request={request} />
        ))}
      </ul>
    </ExcerptPanel>
  );
}

function FollowUpRow({ request }: { request: FollowUp }) {
  const label = followUpLabel(request.follow_up_at, request.status);
  const whatsapp = whatsappUrl(request.phone);
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <RecordLink href={requestHref(request)}>{request.name}</RecordLink>
          <StatusBadge options={REQUEST_STATUSES} value={request.status} />
        </p>
        <p className="mt-0.5 break-words text-[13px] text-zinc-400">
          {requestRef(request.id)} · {labelOf(SERVICE_TYPES, request.type)}
          {request.company && (
            <>
              {' · '}
              <bdi>{request.company}</bdi>
            </>
          )}
          {request.assignee_name && (
            <>
              {' · '}
              <bdi>{request.assignee_name}</bdi>
            </>
          )}
        </p>
        {label && (
          <p title={label.title} className={cn('mt-0.5 text-[13px]', label.overdue ? 'text-rose-300' : 'text-zinc-300')}>
            {label.overdue ? label.text : `Due ${label.text}`}
          </p>
        )}
      </div>
      {whatsapp && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`WhatsApp ${request.name}`}
          title="WhatsApp"
          className="crm-btn-icon"
        >
          <WhatsAppIcon className="h-4 w-4" />
        </a>
      )}
    </li>
  );
}

export function MyTasks({ list, now }: { list: Excerpt<Task>; now: Date }) {
  return (
    <ExcerptPanel title="My tasks due" list={list} more={[{ href: '/admin/tasks', label: 'All my tasks' }]} empty="You have no tasks due today.">
      <TaskList tasks={list.rows} now={now} showLink label="My tasks due today or earlier" />
    </ExcerptPanel>
  );
}
