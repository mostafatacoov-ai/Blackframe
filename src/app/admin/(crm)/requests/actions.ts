'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { AREAS, areaOf, projectHref, requestHref } from '@/lib/crm/areas';
import {
  PRIORITIES,
  REQUEST_SOURCES,
  REQUEST_STATUSES,
  SERVICE_TYPES,
  isOneOf,
  labelOf,
  requestRef,
  type Option,
  type RequestSource,
  type ServiceType,
} from '@/lib/crm/constants';
import { formatDateTime, toLocalInput } from '@/lib/crm/dates';
import { EMPTY_TICKET, REQUEST_PRINT_FIELDS } from '@/lib/crm/print';
import { sourcesFor } from '@/components/admin/requests/options';
import { runAction } from '@/server/action';
import { deleteActivities, logActivity } from '@/server/activities';
import { hasPermission } from '@/lib/crm/permissions';
import { requireOwner, requireUser } from '@/server/auth/session';
import { db, transaction, type Db } from '@/server/db';
import { readForm } from '@/server/form';
import { drainNotifications, isAlertChannel, latestAlert, parseExtra, queueAlert } from '@/server/notifications';
import { readTicket } from '@/server/projects';
import { changeRequestStatus, convertRequest, type Conversion, type RequestRow } from '@/server/requests';
import { getEmailSettings, getWhatsAppSettings, isEmailReady, isWhatsAppReady } from '@/server/settings';

type Form = ReturnType<typeof readForm>;

const GONE = 'This request no longer exists. Someone may have deleted it.';

const refresh = () => revalidatePath('/admin', 'layout');

const lockRequest = (tx: Db, id: number) => tx.row<RequestRow>('SELECT r.* FROM requests r WHERE r.id = ? FOR UPDATE', [id]);

const activeUser = (id: number, on: Db = db) =>
  on.row<{ name: string }>('SELECT u.name FROM users u WHERE u.id = ? AND u.is_active = 1', [id]);

const clientName = (id: number, on: Db = db) => on.row<{ name: string }>('SELECT c.name FROM clients c WHERE c.id = ?', [id]);

/** What the new and edit forms have in common. The keys are the column names. */
function readDetails(f: Form, sources: Option<RequestSource>[]) {
  const locale = f.raw('locale');
  const values = {
    name: f.text('name', 'Name', { required: true, max: 160 }),
    company: f.text('company', 'Company', { max: 160 }),
    email: f.email('email', 'Email'),
    phone: f.phone('phone', 'Phone'),
    locale: locale === 'ar' || locale === 'en' ? locale : null,
    type: f.option('type', 'Service', SERVICE_TYPES),
    source: f.option('source', 'Source', sources),
    is_24h: f.checkbox('is24h') ? 1 : 0,
    priority: f.option('priority', 'Priority', PRIORITIES, 'normal'),
    message: f.text('message', 'Message', { max: 5000 }),
    estimated_value: f.money('estimatedValue', 'Estimated value'),
    currency: f.currency(),
  };
  if (!f.raw('phone') && !f.raw('email')) f.fail('phone', 'Add a phone number or an email address.');
  return values;
}

const FIELD_LABELS: Record<keyof ReturnType<typeof readDetails>, string> = {
  name: 'name',
  company: 'company',
  email: 'email',
  phone: 'phone',
  locale: 'language',
  type: 'service',
  source: 'source',
  is_24h: '24-hour request',
  priority: 'priority',
  message: 'message',
  estimated_value: 'estimated value',
  currency: 'currency',
};

/** The answers as stored in `extra`, with those about the print as posted. The form only has them for print requests. */
function readAnswers(f: Form, formData: FormData, stored: string | null): string | null {
  if (!formData.has(REQUEST_PRINT_FIELDS[0].name)) return stored;
  const answers = parseExtra(stored);
  for (const { name, label, max } of REQUEST_PRINT_FIELDS) {
    const value = f.text(name, label, { max });
    if (value) answers[label] = value;
    else delete answers[label];
  }
  const next = Object.keys(answers).length ? JSON.stringify(answers) : null;
  return JSON.stringify(parseExtra(stored)) === JSON.stringify(answers) ? stored : next;
}

/* ---------------------------------------------------------------- Add, edit, delete */

const DENIED = "You don't have permission for this section.";

/** For requests that came in by phone, WhatsApp and so on. Nobody is alerted: the person adding it already knows. */
export async function createRequest(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const values = readDetails(f, sourcesFor());
    if (!hasPermission(user, areaOf(values.type))) return failure(DENIED);
    const extra = readAnswers(f, formData, null);
    const followUp = f.dateTime('followUp', 'Follow-up');
    const assignedTo = f.id('assignedTo', 'Team member');
    const clientId = f.id('clientId', 'Client');
    if (clientId && !hasPermission(user, 'clients')) return failure(DENIED);
    if (assignedTo && !(await activeUser(assignedTo))) f.fail('assignedTo', 'Choose an active team member.');
    if (clientId && !(await clientName(clientId))) f.fail('clientId', 'This client no longer exists.');
    if (f.invalid) return f.error();

    const now = new Date();
    const id = await transaction(async (tx) => {
      const { insertId } = await tx.run(
        `INSERT INTO requests (name, company, email, phone, locale, type, source, is_24h, priority, message, extra, estimated_value, currency,
           follow_up_at, assigned_to, client_id, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          values.name,
          values.company,
          values.email,
          values.phone,
          values.locale,
          values.type,
          values.source,
          values.is_24h,
          values.priority,
          values.message,
          extra,
          values.estimated_value,
          values.currency,
          followUp,
          assignedTo,
          clientId,
          user.id,
          now,
          now,
        ]
      );
      const service = labelOf(SERVICE_TYPES, values.type);
      const source = labelOf(REQUEST_SOURCES, values.source);
      await logActivity({ entity: 'request', entityId: insertId, body: `Added by hand: ${service}, ${source}`, userId: user.id }, tx);
      if (clientId) {
        await logActivity(
          { entity: 'client', entityId: clientId, body: `New request ${requestRef(insertId)}: ${service}`, userId: user.id },
          tx
        );
      }
      return insertId;
    });

    refresh();
    redirect(`${requestHref({ id, type: values.type })}?flash=created`);
  });
}

export async function updateRequest(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const id = f.id('id', 'Request', { required: true });
    if (!id) return failure(GONE);

    const result = await transaction(async (tx): Promise<ActionState | ServiceType> => {
      const current = await lockRequest(tx, id);
      if (!current) return failure(GONE);
      if (!hasPermission(user, areaOf(current.type))) return failure(DENIED);

      const values = readDetails(f, sourcesFor(current.source));
      if (!hasPermission(user, areaOf(values.type))) return failure(DENIED);
      const extra = readAnswers(f, formData, current.extra);
      // The field is only on the form when the request was already lost as the page was opened.
      const lostReason =
        current.status === 'lost' && formData.has('lostReason') ? f.text('lostReason', 'Reason', { max: 255 }) : current.lost_reason;
      // Once there is a project, the client is the project's client.
      const clientId = current.project_id ? current.client_id : f.id('clientId', 'Client');
      if (clientId !== current.client_id && !hasPermission(user, 'clients')) return failure(DENIED);
      const client = clientId && clientId !== current.client_id ? await clientName(clientId, tx) : null;
      if (clientId && clientId !== current.client_id && !client) f.fail('clientId', 'This client no longer exists.');
      if (f.invalid) return f.error();

      const changed = (Object.keys(FIELD_LABELS) as (keyof typeof FIELD_LABELS)[])
        .filter((key) => values[key] !== current[key])
        .map((key) => FIELD_LABELS[key]);
      if (extra !== current.extra) changed.push('print details');
      if (lostReason !== current.lost_reason) changed.push('reason it was lost');
      const relinked = clientId !== current.client_id;
      if (!changed.length && !relinked) return values.type;

      await tx.run(
        `UPDATE requests SET name = ?, company = ?, email = ?, phone = ?, locale = ?, type = ?, source = ?, is_24h = ?, priority = ?,
           message = ?, extra = ?, estimated_value = ?, currency = ?, lost_reason = ?, client_id = ? WHERE id = ?`,
        [
          values.name,
          values.company,
          values.email,
          values.phone,
          values.locale,
          values.type,
          values.source,
          values.is_24h,
          values.priority,
          values.message,
          extra,
          values.estimated_value,
          values.currency,
          lostReason,
          clientId,
          id,
        ]
      );
      if (changed.length) {
        await logActivity({ entity: 'request', entityId: id, body: `Details changed: ${changed.join(', ')}`, userId: user.id }, tx);
      }
      if (client && clientId) await logLink(tx, id, clientId, client.name, user.id);
      else if (relinked) await logActivity({ entity: 'request', entityId: id, body: 'Unlinked from the client', userId: user.id }, tx);
      return values.type;
    });
    if (typeof result !== 'string') return result;

    refresh();
    redirect(`${requestHref({ id, type: result })}?flash=saved`);
  });
}

export async function deleteRequest(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requireOwner();
    const id = readForm(formData).id('id', 'Request', { required: true });
    if (!id) return failure(GONE);
    // Its tasks and alerts are removed by the database.
    const request = await transaction(async (tx) => {
      const found = await lockRequest(tx, id);
      await tx.run('DELETE FROM requests WHERE id = ?', [id]);
      await deleteActivities('request', id, tx);
      return found;
    });
    refresh();
    redirect(`/admin/${areaOf(request?.type ?? 'website')}/requests?flash=deleted`);
  });
}

/* ---------------------------------------------------------------- Controls on the request page and the board */

/** Used by the board, the status control and "Mark as contacted". */
export async function setRequestStatus(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const id = f.id('id', 'Request', { required: true });
    const to = f.option('status', 'Status', REQUEST_STATUSES);
    const from = f.raw('from');
    const lostReason = f.text('lostReason', 'Reason', { max: 255 });
    if (f.invalid || !id) return f.error('The status could not be changed.');

    const change = await transaction(async (tx) => {
      const current = await lockRequest(tx, id);
      if (!current) return { outcome: 'missing' as const };
      if (!hasPermission(user, areaOf(current.type))) return { outcome: 'denied' as const };
      return changeRequestStatus(tx, {
        id,
        to,
        from: isOneOf(REQUEST_STATUSES, from) ? from : undefined,
        lostReason,
        userId: user.id,
      });
    });
    if (change.outcome === 'denied') return failure(DENIED);
    // Also when nothing changed: the page was out of date then.
    refresh();
    if (change.outcome === 'missing') return failure(GONE);
    if (change.outcome === 'conflict') {
      return failure(`Someone already changed the status to ${labelOf(REQUEST_STATUSES, change.current)}.`);
    }
    const label = labelOf(REQUEST_STATUSES, to);
    return success(change.outcome === 'unchanged' ? `The status is already ${label}.` : `Status changed to ${label}.`);
  });
}

export async function setFollowUp(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const id = f.id('id', 'Request', { required: true });
    const followUp = f.dateTime('followUp', 'Follow-up');
    if (f.invalid || !id) return f.error('Enter a valid date and time.');

    const body = followUp ? `Follow-up set for ${formatDateTime(followUp)}` : 'Follow-up cleared';
    const outcome = await transaction(async (tx): Promise<'ok' | 'missing' | 'denied'> => {
      const current = await lockRequest(tx, id);
      if (!current) return 'missing';
      if (!hasPermission(user, areaOf(current.type))) return 'denied';
      if (toLocalInput(current.follow_up_at) === toLocalInput(followUp)) return 'ok';
      await tx.run('UPDATE requests SET follow_up_at = ? WHERE id = ?', [followUp, id]);
      await logActivity({ entity: 'request', entityId: id, body, userId: user.id }, tx);
      return 'ok';
    });
    if (outcome === 'denied') return failure(DENIED);
    if (outcome === 'missing') return failure(GONE);
    refresh();
    return success(`${body}.`);
  });
}

export async function setAssignee(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const id = f.id('id', 'Request', { required: true });
    const assignedTo = f.id('assignedTo', 'Team member');
    if (f.invalid || !id) return f.error('Choose an active team member.');
    const assignee = assignedTo ? await activeUser(assignedTo) : null;
    if (assignedTo && !assignee) return failure('Choose an active team member.');

    const body = assignee ? `Assigned to ${assignee.name}` : 'No longer assigned to anyone';
    const outcome = await transaction(async (tx): Promise<'ok' | 'missing' | 'denied'> => {
      const current = await lockRequest(tx, id);
      if (!current) return 'missing';
      if (!hasPermission(user, areaOf(current.type))) return 'denied';
      if (current.assigned_to === assignedTo) return 'ok';
      await tx.run('UPDATE requests SET assigned_to = ? WHERE id = ?', [assignedTo, id]);
      await logActivity({ entity: 'request', entityId: id, body, userId: user.id }, tx);
      return 'ok';
    });
    if (outcome === 'denied') return failure(DENIED);
    if (outcome === 'missing') return failure(GONE);
    refresh();
    return success(`${body}.`);
  });
}

async function logLink(tx: Db, requestId: number, clientId: number, name: string, userId: number) {
  await logActivity({ entity: 'request', entityId: requestId, body: `Linked to client ${name}`, userId }, tx);
  await logActivity({ entity: 'client', entityId: clientId, body: `Request ${requestRef(requestId)} linked to this client`, userId }, tx);
}

/** Accepts the suggested existing client. */
export async function linkClient(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    if (!hasPermission(user, 'clients')) return failure(DENIED);
    const f = readForm(formData);
    const id = f.id('id', 'Request', { required: true });
    const clientId = f.id('clientId', 'Client', { required: true });
    if (!id || !clientId) return failure('Choose a client.');

    const result = await transaction(async (tx): Promise<ActionState> => {
      const request = await lockRequest(tx, id);
      if (!request) return failure(GONE);
      if (!hasPermission(user, areaOf(request.type))) return failure(DENIED);
      const client = await clientName(clientId, tx);
      if (!client) return failure('This client no longer exists.');
      if (request.client_id === clientId) return success(`Linked to ${client.name}.`);
      if (request.client_id) return failure('This request is already linked to another client.');
      await tx.run('UPDATE requests SET client_id = ? WHERE id = ?', [clientId, id]);
      await logLink(tx, id, clientId, client.name, user.id);
      return success(`Linked to ${client.name}.`);
    });
    refresh();
    return result;
  });
}

export async function resendAlert(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const id = f.id('id', 'Request', { required: true });
    const channel = f.raw('channel');
    if (!isAlertChannel(channel)) return failure('Choose WhatsApp or email.');
    const row = id ? await db.row<{ id: number; type: ServiceType }>('SELECT r.id, r.type FROM requests r WHERE r.id = ?', [id]) : null;
    if (!row) return failure(GONE);
    if (!hasPermission(user, areaOf(row.type))) return failure(DENIED);
    const ready = channel === 'whatsapp' ? isWhatsAppReady(await getWhatsAppSettings()) : isEmailReady(await getEmailSettings());
    if (!ready) {
      return failure(
        `${channel === 'whatsapp' ? 'WhatsApp' : 'Email'} alerts are not set up. ${hasPermission(user, 'settings') ? 'Do that' : 'An admin can do that'} in Settings.`
      );
    }

    // One that is still waiting for its next try is brought forward, so that two don't go out.
    const last = await latestAlert(row.id, channel);
    const alertId = last?.status === 'pending' ? last.id : (await queueAlert(row.id, db, [channel]))[0];
    // A second ago, because the column has no milliseconds and MySQL rounds them up: "now" may not be due yet.
    await db.run("UPDATE notifications SET next_attempt_at = ? WHERE id = ? AND status = 'pending'", [
      new Date(Date.now() - 1000),
      alertId,
    ]);
    after(() => drainNotifications());
    refresh();
    return success('Sending the alert. Reload this page in a moment to see whether it arrived.');
  });
}

/* ---------------------------------------------------------------- Request -> client and project */

export async function convertToProject(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const requestId = f.id('id', 'Request', { required: true });
    if (!requestId) return failure(GONE);
    const sourceRow = await db.row<{ type: ServiceType }>('SELECT type FROM requests WHERE id = ?', [requestId]);
    if (!sourceRow) return failure(GONE);
    if (!hasPermission(user, areaOf(sourceRow.type))) return failure(DENIED);

    let client: Conversion['client'];
    if (f.raw('clientMode') === 'existing') {
      client = { id: f.id('clientId', 'Client', { required: true }) ?? 0 };
    } else {
      if (!hasPermission(user, 'clients')) return failure(DENIED);
      client = {
        name: f.text('clientName', 'Name', { required: true, max: 160 }),
        company: f.text('clientCompany', 'Company', { max: 160 }),
        email: f.email('clientEmail', 'Email'),
        phone: f.phone('clientPhone', 'Phone'),
      };
    }
    const type = f.option('type', 'Service', SERVICE_TYPES);
    const area = areaOf(type);
    if (!hasPermission(user, area)) return failure("You don't have permission for this section.");
    const project: Conversion['project'] = {
      name: f.text('projectName', `${AREAS[area].project} name`, { required: true, max: 200 }),
      type,
      print: area === 'printing' ? readTicket(f) : EMPTY_TICKET,
      deadline: f.dateTime('deadline', 'Deadline'),
      description: f.text('description', 'Description', { max: 8000 }),
      money: hasPermission(user, 'finance') ? { budget: f.money('budget', 'Budget'), currency: f.currency() } : null,
    };
    if (f.invalid) return f.error();

    const result = await convertRequest({ requestId, userId: user.id, client, project });
    if (result.outcome === 'refused') {
      if (result.reason === 'missing') return failure(GONE);
      if (result.reason === 'lost') return failure('This request is marked as lost. Change its status first.');
      f.fail('clientId', 'This client no longer exists.');
      return f.error();
    }
    refresh();
    redirect(
      result.outcome === 'converted'
        ? `${projectHref({ id: result.projectId, type: result.type })}?flash=converted`
        : `/admin/projects/${result.projectId}`
    );
  });
}
