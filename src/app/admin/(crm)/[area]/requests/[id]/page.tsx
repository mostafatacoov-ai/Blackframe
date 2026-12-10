import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { notFound, redirect } from 'next/navigation';
import { Mail, Phone } from 'lucide-react';
import { AREAS, areaOf, projectHref, requestHref } from '@/lib/crm/areas';
import {
  PRIORITIES,
  REQUEST_SOURCES,
  REQUEST_STATUSES,
  SERVICE_TYPES,
  TASK_STATUSES,
  labelOf,
  projectRef,
  requestRef,
} from '@/lib/crm/constants';
import { formatDateTime, formatRelative, toLocalInput } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { telUrl, whatsappUrl } from '@/lib/crm/phone';
import { ActionButton } from '@/components/admin/form';
import { AlertStatus } from '@/components/admin/requests/AlertStatus';
import { AssigneeControl, FollowUpControl, OneTimeButton, StatusControl } from '@/components/admin/requests/controls';
import { followUpLabel } from '@/components/admin/requests/follow-up';
import { LANGUAGES } from '@/components/admin/requests/options';
import { mailtoUrl, whatsappGreeting } from '@/components/admin/requests/reply';
import { Timeline } from '@/components/admin/Timeline';
import { Badge, Details, EmptyState, Notice, PageHeader, Panel, StatusBadge } from '@/components/admin/ui';
import { WhatsAppIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { requireUser } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { userChoices, type Choice } from '@/server/lookups';
import { latestAlert, parseExtra } from '@/server/notifications';
import {
  findMatchingClients,
  getRequest,
  isOpenStatus,
  requestTasks,
  type ClientMatch,
  type RequestDetail,
  type RequestTask,
} from '@/server/requests';
import { getEmailSettings, getWhatsAppSettings, isEmailReady, isWhatsAppReady } from '@/server/settings';
import { deleteRequest, linkClient, setRequestStatus } from '../../../requests/actions';
import { readArea, type RecordParams } from '../../area';

// The reference only: metadata is worked out apart from the page, before anyone's session is checked.
export async function generateMetadata({ params }: RecordParams): Promise<Metadata> {
  const id = parseId((await params).id);
  return { title: id ? requestRef(id) : 'Requests' };
}

export default async function RequestPage({ params }: RecordParams) {
  const user = await requireUser();
  const area = await readArea(params);
  const id = parseId((await params).id);
  const request = id ? await getRequest(id) : null;
  if (!id || !request) notFound();
  // Its service was changed since the link was made.
  if (areaOf(request.type) !== area) redirect(requestHref(request));

  const [tasks, users, whatsappAlert, emailAlert, whatsapp, email, matches] = await Promise.all([
    requestTasks(id),
    userChoices(),
    latestAlert(id, 'whatsapp'),
    latestAlert(id, 'email'),
    getWhatsAppSettings(),
    getEmailSettings(),
    request.client_id ? [] : findMatchingClients(request),
  ]);
  const isOwner = user.role === 'owner';
  const open = isOpenStatus(request.status);

  return (
    <>
      <PageHeader
        back={{ href: `/admin/${area}/requests`, label: AREAS[area].requests }}
        title={request.name}
        badges={
          <>
            <StatusBadge options={REQUEST_STATUSES} value={request.status} />
            {request.is_24h === 1 && <Badge tone="accent">24-hour</Badge>}
          </>
        }
        description={
          <>
            {requestRef(id)} · {labelOf(SERVICE_TYPES, request.type)} · received{' '}
            <time dateTime={request.created_at.toISOString()} title={formatDateTime(request.created_at)}>
              {formatRelative(request.created_at)}
            </time>
          </>
        }
        actions={<ReplyActions request={request} />}
      />

      {open && request.is_24h === 1 && <TwentyFourHours received={request.created_at} />}

      {/* Source order is the phone's order: message, then progress and contact, then tasks and activity. */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
        <MessagePanel request={request} />

        <div className="min-w-0 space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Panel title="Progress">
            <div className="space-y-4">
              <StatusControl id={id} name={request.name} status={request.status} />
              <FollowUp request={request} />
              <AssigneeControl
                id={id}
                assignedTo={request.assigned_to ? String(request.assigned_to) : ''}
                users={withCurrent(users, request)}
              />
            </div>
          </Panel>
          <ClientPanel request={request} matches={matches} />
          <DetailsPanel request={request} />
          <AlertStatus
            requestId={id}
            channels={[
              { channel: 'whatsapp', alert: whatsappAlert, ready: isWhatsAppReady(whatsapp) },
              { channel: 'email', alert: emailAlert, ready: isEmailReady(email) },
            ]}
            isOwner={isOwner}
          />
          {isOwner && (
            <ActionButton
              action={deleteRequest}
              fields={{ id }}
              variant="danger"
              confirm={{
                title: `Delete ${requestRef(id)}?`,
                body: (
                  <>
                    The request from <bdi>{request.name}</bdi> is deleted with its activity
                    {tasks.length > 0 && ` and ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}. This can&apos;t be undone.
                    {(request.client_id || request.project_id) && ` The linked client and ${AREAS[area].project.toLowerCase()} stay.`}
                  </>
                ),
                confirmLabel: 'Delete request',
                danger: true,
              }}
            >
              Delete request
            </ActionButton>
          )}
        </div>

        <div className="min-w-0 space-y-5">
          <TasksPanel requestId={id} tasks={tasks} />
          <Timeline entity="request" entityId={id} />
        </div>
      </div>
    </>
  );
}

/** First thing on the page: the owner usually gets here from an alert, to answer. */
function ReplyActions({ request }: { request: RequestDetail }) {
  const whatsapp = whatsappUrl(request.phone, whatsappGreeting(request));
  const size = 'max-sm:h-11 max-sm:px-4';
  return (
    <>
      {whatsapp && (
        <a href={whatsapp} target="_blank" rel="noreferrer noopener" className={cn('crm-btn-whatsapp', size)}>
          <WhatsAppIcon className="h-4 w-4" />
          WhatsApp
        </a>
      )}
      {request.phone && (
        <a href={telUrl(request.phone)} className={cn('crm-btn-secondary', size)}>
          <Phone aria-hidden className="h-4 w-4" />
          Call
        </a>
      )}
      {request.email && (
        <a href={mailtoUrl(request.email, request)} className={cn('crm-btn-secondary', size)}>
          <Mail aria-hidden className="h-4 w-4" />
          Email
        </a>
      )}
      {request.status === 'new' && (
        <OneTimeButton
          action={setRequestStatus}
          fields={{ id: request.id, status: 'contacted', from: 'new' }}
          className={cn('crm-btn-primary', size)}
        >
          Mark as contacted
        </OneTimeButton>
      )}
    </>
  );
}

function TwentyFourHours({ received }: { received: Date }) {
  const mark = new Date(received.getTime() + 24 * 3_600_000);
  return (
    <div className="mb-5">
      <Notice tone="warning" title="24-hour request">
        Received {formatRelative(received)}. 24 hours from the request: {formatDateTime(mark)} ({formatRelative(mark)}).
      </Notice>
    </div>
  );
}

function MessagePanel({ request }: { request: RequestDetail }) {
  const answers = Object.entries(parseExtra(request.extra));
  return (
    <Panel title="Message" className="min-w-0">
      {request.message ? (
        <p dir="auto" className="whitespace-pre-wrap break-words text-start text-[15px] leading-relaxed text-zinc-100">
          {request.message}
        </p>
      ) : (
        <p className="text-sm text-zinc-400">No message.</p>
      )}
      {answers.length > 0 && (
        <div className="mt-5 border-t border-[color:var(--crm-line)] pt-5">
          <Details rows={answers.map(([label, value]) => [label, <Answer key={label} value={value} />])} />
        </div>
      )}
    </Panel>
  );
}

function Answer({ value }: { value: string }) {
  if (!/^https?:\/\/\S+$/i.test(value)) return value;
  return (
    <a href={value} target="_blank" rel="noreferrer noopener" className="crm-link break-all">
      {value}
    </a>
  );
}

function FollowUp({ request }: { request: RequestDetail }) {
  const value = toLocalInput(request.follow_up_at);
  const label = followUpLabel(request.follow_up_at, request.status);
  return (
    <div>
      <FollowUpControl key={value} id={request.id} value={value} />
      {label && <p className={cn('mt-1.5 text-[13px]', label.overdue ? 'text-rose-300' : 'text-zinc-400')}>{label.text}</p>}
    </div>
  );
}

/** A team member who has left isn't offered any more, but still shows on the requests they had. */
function withCurrent(users: Choice[], request: RequestDetail): Choice[] {
  const current = request.assigned_to ? String(request.assigned_to) : null;
  if (!current || users.some((u) => u.value === current)) return users;
  return [...users, { value: current, label: `${request.assignee_name ?? 'Unknown'} (inactive)` }];
}

function ClientPanel({ request, matches }: { request: RequestDetail; matches: ClientMatch[] }) {
  const { project } = AREAS[areaOf(request.project_type ?? request.type)];
  const canConvert = !request.project_id && request.status !== 'lost';
  return (
    <Panel title={`Client and ${project.toLowerCase()}`}>
      {request.client_id || request.project_id ? (
        <Details
          rows={[
            [
              'Client',
              request.client_id && (
                <Link href={`/admin/clients/${request.client_id}`} className="crm-link">
                  {request.client_name}
                </Link>
              ),
            ],
            [
              project,
              request.project_id && request.project_type && (
                <Link href={projectHref({ id: request.project_id, type: request.project_type })} className="crm-link">
                  <bdi>{projectRef(request.project_id)}</bdi> <bdi>{request.project_name}</bdi>
                </Link>
              ),
            ],
          ]}
        />
      ) : matches.length > 0 ? (
        <>
          <p className="text-sm text-zinc-300">This looks like someone you already work with.</p>
          <ul className="mt-3 space-y-3">
            {matches.map((match) => (
              <li key={match.id} className="rounded-lg border border-white/10 p-3 text-sm">
                <Link href={`/admin/clients/${match.id}`} dir="auto" className="crm-link block break-words text-start">
                  {match.name}
                </Link>
                <p className="mt-0.5 text-[13px] text-zinc-400">
                  {match.company && (
                    <>
                      <bdi>{match.company}</bdi>
                      {' · '}
                    </>
                  )}
                  {match.reason === 'email' ? 'Same email address' : 'Same phone number'}
                </p>
                <div className="mt-2.5">
                  <OneTimeButton
                    action={linkClient}
                    fields={{ id: request.id, clientId: match.id }}
                    className="crm-btn-secondary h-auto min-h-9 max-w-full whitespace-normal py-1.5 text-start"
                  >
                    <span className="min-w-0 break-words">
                      Link to <bdi>{match.name}</bdi>
                    </span>
                  </OneTimeButton>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-sm text-zinc-400">Not linked to a client yet.</p>
      )}
      {canConvert && (
        <Link
          href={`${requestHref(request)}/convert`}
          // While a request is new, answering it is the main thing to do.
          className={cn('mt-4', request.status === 'new' ? 'crm-btn-secondary' : 'crm-btn-primary')}
        >
          {request.client_id ? 'Create' : 'Create client and'} {project.toLowerCase()}
        </Link>
      )}
    </Panel>
  );
}

function DetailsPanel({ request }: { request: RequestDetail }) {
  const language = LANGUAGES.find((l) => l.value === request.locale)?.label;
  return (
    <Panel
      title="Details"
      actions={
        <Link href={`${requestHref(request)}/edit`} className="crm-btn-ghost">
          Edit
        </Link>
      }
    >
      <Details
        rows={[
          ['Company', request.company],
          [
            'Phone',
            request.phone && (
              <>
                <a href={telUrl(request.phone)} dir="ltr" className="crm-link">
                  {request.phone}
                </a>
                {!whatsappUrl(request.phone) && (
                  <span dir="ltr" className="mt-0.5 block text-[13px] text-zinc-400">
                    Add the country code to use WhatsApp.
                  </span>
                )}
              </>
            ),
          ],
          [
            'Email',
            request.email && (
              <a href={mailtoUrl(request.email, request)} dir="ltr" className="crm-link break-all">
                {request.email}
              </a>
            ),
          ],
          ['Language', language],
          ['Service', labelOf(SERVICE_TYPES, request.type)],
          ['Source', labelOf(REQUEST_SOURCES, request.source)],
          ['Priority', labelOf(PRIORITIES, request.priority)],
          [
            'Estimated value',
            request.estimated_value === null ? null : (
              <span className="tabular-nums">{formatMoney(toCents(request.estimated_value), request.currency, { compact: true })}</span>
            ),
          ],
          ['Received', formatDateTime(request.created_at)],
          ['Added by', request.creator_name],
          ['First contacted', formatDateTime(request.first_contacted_at)],
          ['Closed', formatDateTime(request.closed_at)],
          ['Why it was lost', request.lost_reason],
        ]}
      />
    </Panel>
  );
}

function TasksPanel({ requestId, tasks }: { requestId: number; tasks: RequestTask[] }) {
  const addTask = (
    <Link href={`/admin/tasks/new?request=${requestId}`} className="crm-btn-secondary">
      Add task
    </Link>
  );
  if (!tasks.length) {
    return (
      <Panel title="Tasks" flush>
        <EmptyState title="No tasks" action={addTask}>
          Add one for anything that has to happen before you can quote or start.
        </EmptyState>
      </Panel>
    );
  }
  const now = Date.now();
  return (
    <Panel title="Tasks" actions={addTask} flush>
      <ul className="divide-y divide-white/[0.05]">
        {tasks.map((task) => {
          const overdue = task.status !== 'done' && task.due_at !== null && task.due_at.getTime() < now;
          return (
            <li key={task.id} className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <Link
                  href={`/admin/tasks/${task.id}/edit`}
                  dir="auto"
                  className="block break-words text-start text-sm font-medium text-white underline-offset-4 hover:underline"
                >
                  {task.title}
                </Link>
                {(task.due_at || task.assignee_name) && (
                  <p className="mt-0.5 text-[13px] text-zinc-400">
                    {task.due_at && (
                      <span className={overdue ? 'text-rose-300' : undefined}>
                        {overdue ? 'Overdue, ' : ''}due {formatDateTime(task.due_at)}
                      </span>
                    )}
                    {task.due_at && task.assignee_name && ' · '}
                    {task.assignee_name && <bdi>{task.assignee_name}</bdi>}
                  </p>
                )}
              </div>
              <StatusBadge options={TASK_STATUSES} value={task.status} />
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
