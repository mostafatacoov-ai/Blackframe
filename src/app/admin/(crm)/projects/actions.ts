'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { AREAS, areaOf, projectHref, statusesIn } from '@/lib/crm/areas';
import { PRINT_STATUSES, PRIORITIES, SERVICE_TYPES, labelOf, projectRef } from '@/lib/crm/constants';
import { formatDateTime, toLocalInput, today } from '@/lib/crm/dates';
import { EMPTY_TICKET, PRINT_FIELDS } from '@/lib/crm/print';
import { runAction } from '@/server/action';
import { deleteActivities, logActivity } from '@/server/activities';
import { hasPermission } from '@/lib/crm/permissions';
import { requireOwner, requireUser } from '@/server/auth/session';
import { describeCounts, getClient } from '@/server/clients';
import { transaction } from '@/server/db';
import { readForm } from '@/server/form';
import {
  insertProject,
  lockProject,
  projectMoneyRecords,
  readTicket,
  setProjectStatus,
  updateProject,
  type ProjectValues,
} from '@/server/projects';
import { isActiveUser } from '@/server/tasks';

type Form = ReturnType<typeof readForm>;
type MoneyValues = Pick<ProjectValues, 'budget' | 'currency'>;

const GONE = 'This project no longer exists.';

/** Everything but the money, which only owners may post. */
function readDetails(f: Form) {
  const type = f.option('type', 'Service', SERVICE_TYPES, 'website');
  const printing = areaOf(type) === 'printing';
  const values = {
    client_id: f.id('client_id', 'Client', { required: true }) ?? 0,
    name: f.text('name', 'Name', { required: true, max: 200 }),
    type,
    priority: f.option('priority', 'Priority', PRIORITIES, 'normal'),
    is_24h: f.checkbox('is_24h') ? 1 : 0,
    description: f.text('description', 'Description', { max: 10_000 }),
    url: printing ? null : f.url('url', 'Website address'),
    start_date: f.date('start_date', 'Start date'),
    deadline_at: f.dateTime('deadline_at', 'Deadline'),
    assigned_to: f.id('assigned_to', 'Person'),
    ...(printing ? readTicket(f) : EMPTY_TICKET),
  };
  if (values.start_date && values.deadline_at && today(values.deadline_at) < values.start_date) {
    f.fail('deadline_at', 'The deadline is before the start date.');
  }
  return values;
}

const readMoney = (f: Form): MoneyValues => ({ budget: f.money('budget', 'Budget'), currency: f.currency() });

export async function createProject(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const details = readDetails(f);
    const area = areaOf(details.type);
    if (!hasPermission(user, area)) return failure("You don't have permission for this section.");
    const status = f.option('status', 'Status', statusesIn(area), 'planning');
    const money = hasPermission(user, 'finance') ? readMoney(f) : null;

    const client = details.client_id ? await getClient(details.client_id) : null;
    if (!client) f.fail('client_id', 'This client no longer exists.');
    if (details.assigned_to && !(await isActiveUser(details.assigned_to))) f.fail('assigned_to', 'Choose someone from the list.');
    if (f.invalid || !client) return f.error();

    const values: ProjectValues = { ...details, ...(money ?? { budget: null, currency: client.currency }) };
    const id = await transaction(async (tx) => {
      const projectId = await insertProject(values, status, user.id, tx);
      await logActivity({ entity: 'project', entityId: projectId, body: `${AREAS[area].project} created`, userId: user.id }, tx);
      const body = `${AREAS[area].project} ${projectRef(projectId)} ${values.name} created`;
      await logActivity({ entity: 'client', entityId: client.id, body, userId: user.id }, tx);
      return projectId;
    });
    revalidatePath('/admin', 'layout');
    redirect(`${projectHref({ id, type: values.type })}?flash=created`);
  });
}

/** How the fields are called in the activity log. The others have an entry of their own. */
const FIELD_NAMES = {
  name: 'name',
  type: 'service',
  priority: 'priority',
  is_24h: '24-hour promise',
  description: 'description',
  url: 'website address',
  start_date: 'start date',
  budget: 'budget',
  currency: 'currency',
  ...(Object.fromEntries(PRINT_FIELDS.map((p) => [p.name, p.label.toLowerCase()])) as Record<(typeof PRINT_FIELDS)[number]['name'], string>),
} as const satisfies Partial<Record<keyof ProjectValues, string>>;

export async function saveProject(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const id = f.id('id', 'Project', { required: true });
    if (!id) return failure(GONE);

    const details = readDetails(f);
    const area = areaOf(details.type);
    if (!hasPermission(user, area)) return failure("You don't have permission for this section.");
    const status = f.option('status', 'Status', statusesIn(area));
    const money = hasPermission(user, 'finance') ? readMoney(f) : null;
    if (f.invalid) return f.error();

    const problem = await transaction(async (tx): Promise<ActionState | null> => {
      const before = await lockProject(id, tx);
      if (!before) return failure(GONE);
      // Their stages and fields differ. The forms don't offer it either.
      if (areaOf(before.type) !== areaOf(details.type)) return failure("A project can't become a print order, or the other way round.");

      const values: ProjectValues = { ...details, ...(money ?? { budget: before.budget, currency: before.currency }) };
      // The input has no seconds: an untouched deadline must not move.
      if (toLocalInput(before.deadline_at) === toLocalInput(values.deadline_at)) values.deadline_at = before.deadline_at;

      const log: string[] = [];

      if (values.client_id !== before.client_id) {
        const clients = await tx.rows<{ id: number; name: string }>('SELECT c.id, c.name FROM clients c WHERE c.id IN (?)', [
          [before.client_id, values.client_id],
        ]);
        const nameOf = (clientId: number) => clients.find((c) => c.id === clientId)?.name;
        if (!nameOf(values.client_id)) return failure('This client no longer exists.', { client_id: 'Choose another client.' });

        const { invoices, payments } = await projectMoneyRecords(id, tx);
        if (invoices || payments) {
          return failure('The client was not changed and nothing was saved.', {
            client_id: 'This project already has invoices or payments from its client, so it has to stay with that client.',
          });
        }
        log.push(`Client changed from ${nameOf(before.client_id)} to ${nameOf(values.client_id)}`);
      }

      if (values.assigned_to !== before.assigned_to) {
        const person = values.assigned_to
          ? await tx.row<{ name: string }>('SELECT u.name FROM users u WHERE u.id = ? AND u.is_active = 1', [values.assigned_to])
          : null;
        if (values.assigned_to && !person) {
          return failure('Check the highlighted fields.', { assigned_to: 'Choose someone from the list.' });
        }
        log.push(person ? `Assigned to ${person.name}` : 'No longer assigned to anyone');
      }

      if (values.deadline_at?.getTime() !== before.deadline_at?.getTime()) {
        log.push(values.deadline_at ? `Deadline set to ${formatDateTime(values.deadline_at)}` : 'Deadline removed');
      }

      const fields = (Object.keys(FIELD_NAMES) as (keyof typeof FIELD_NAMES)[]).filter((key) => values[key] !== before[key]);
      // Amounts stay out of the log: the whole team can read it.
      if (fields.length) log.push(`Updated: ${fields.map((key) => FIELD_NAMES[key]).join(', ')}`);

      await updateProject(id, values, tx);
      if (values.client_id !== before.client_id) {
        // The request it came from always has the project's client.
        await tx.run('UPDATE requests SET client_id = ? WHERE project_id = ?', [values.client_id, id]);
      }
      await setProjectStatus(id, status, user.id, tx);
      for (const body of log) await logActivity({ entity: 'project', entityId: id, body, userId: user.id }, tx);
      return null;
    });
    if (problem) return problem;

    revalidatePath('/admin', 'layout');
    redirect(`${projectHref({ id, type: details.type })}?flash=saved`);
  });
}

/** For the status box on the project's page. */
export async function changeProjectStatus(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireUser();
    const f = readForm(formData);
    const id = f.id('id', 'Project', { required: true });
    // This list has the stages of both areas. setProjectStatus checks the one that applies.
    const status = f.option('status', 'Status', PRINT_STATUSES);
    if (f.invalid || !id) return failure('Choose a status.');

    const outcome = await transaction(async (tx): Promise<{ kind: 'ok'; type: ProjectValues['type'] } | { kind: 'missing' } | { kind: 'denied' }> => {
      const before = await lockProject(id, tx);
      if (!before) return { kind: 'missing' };
      if (!hasPermission(user, areaOf(before.type))) return { kind: 'denied' };
      const type = await setProjectStatus(id, status, user.id, tx);
      return type ? { kind: 'ok', type } : { kind: 'missing' };
    });
    if (outcome.kind === 'denied') return failure("You don't have permission for this section.");
    revalidatePath('/admin', 'layout');
    return outcome.kind === 'ok' ? success(`Status: ${labelOf(statusesIn(areaOf(outcome.type)), status)}.`) : failure(GONE);
  });
}

export async function deleteProject(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requireOwner();
    const f = readForm(formData);
    const id = f.id('id', 'Project', { required: true });
    if (!id) return failure(GONE);

    let area = areaOf('website');
    const problem = await transaction(async (tx): Promise<ActionState | null> => {
      // Holding the project also holds back new invoices, payments and expenses for it.
      const project = await lockProject(id, tx);
      if (!project) return failure(GONE);
      area = areaOf(project.type);

      const records = describeCounts(await projectMoneyRecords(id, tx));
      if (records) {
        return failure(`This project can't be deleted because it has ${records}. Set its status to Cancelled instead.`);
      }

      await tx.run('DELETE FROM projects WHERE id = ?', [id]);
      await deleteActivities('project', id, tx);
      await logActivity(
        { entity: 'client', entityId: project.client_id, body: `${AREAS[area].project} deleted: ${projectRef(id)} ${project.name}`, userId: user.id },
        tx
      );
      return null;
    });
    if (problem) return problem;

    revalidatePath('/admin', 'layout');
    redirect(`/admin/${area}/projects?flash=deleted`);
  });
}
