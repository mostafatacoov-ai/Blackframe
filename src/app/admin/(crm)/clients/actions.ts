'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { failure, type ActionState } from '@/lib/crm/action-state';
import { CLIENT_STATUSES, REQUEST_SOURCES, labelOf } from '@/lib/crm/constants';
import { runAction } from '@/server/action';
import { deleteActivities, logActivity } from '@/server/activities';
import { requireOwner, requirePermission } from '@/server/auth/session';
import {
  clientDependants,
  describeCounts,
  getClient,
  insertClient,
  lockClient,
  similarClients,
  updateClient,
  type ClientValues,
} from '@/server/clients';
import { transaction } from '@/server/db';
import { readForm } from '@/server/form';

type Form = ReturnType<typeof readForm>;

const GONE = 'This client no longer exists.';

const readClient = (f: Form): ClientValues => ({
  name: f.text('name', 'Name', { required: true, max: 160 }),
  company: f.text('company', 'Company', { max: 160 }),
  email: f.email('email', 'Email'),
  phone: f.phone('phone', 'Phone'),
  website: f.url('website', 'Website'),
  city: f.text('city', 'City', { max: 120 }),
  country: f.text('country', 'Country', { max: 120 }),
  address: f.text('address', 'Address', { max: 500 }),
  tax_number: f.text('tax_number', 'Tax number', { max: 80 }),
  status: f.option('status', 'Status', CLIENT_STATUSES, 'active'),
  source: f.raw('source') ? f.option('source', 'Source', REQUEST_SOURCES) : null,
  currency: f.currency(),
  notes: f.text('notes', 'Notes', { max: 10_000 }),
});

/** How the fields are called in the activity log. Status has its own entry. */
const FIELD_NAMES: Record<Exclude<keyof ClientValues, 'status'>, string> = {
  name: 'name',
  company: 'company',
  email: 'email',
  phone: 'phone',
  website: 'website',
  city: 'city',
  country: 'country',
  address: 'address',
  tax_number: 'tax number',
  source: 'source',
  currency: 'currency',
  notes: 'notes',
};

/**
 * Asks before saving a second record for the same person. The form answers with `acceptDuplicates`,
 * the ids it was warned about. Null when there is nothing to ask.
 */
async function duplicateWarning(
  f: Form,
  contact: { email: string | null; phone: string | null },
  exceptId: number | null
): Promise<ActionState | null> {
  const accepted = f.raw('acceptDuplicates').split(',');
  const similar = await similarClients(contact, exceptId);
  if (similar.every((c) => accepted.includes(String(c.id)))) return null;

  // The invisible marks keep Arabic names from reordering the sentence.
  const names = similar.map((c) => {
    const name = `\u2068${c.name}${c.company ? ` (${c.company})` : ''}\u2069`;
    return `${name} has the same ${c.sameEmail ? 'email address' : 'phone number'}`;
  });
  const message = `You may already have this client: ${names.join('; ')}.`;
  return failure(message, { duplicate: message, duplicateIds: similar.map((c) => c.id).join(',') });
}

export async function createClient(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('clients');
    const f = readForm(formData);
    const values = readClient(f);
    if (f.invalid) return f.error();

    const warning = await duplicateWarning(f, values, null);
    if (warning) return warning;

    const id = await transaction(async (tx) => {
      const clientId = await insertClient(values, user.id, tx);
      await logActivity({ entity: 'client', entityId: clientId, body: 'Client added', userId: user.id }, tx);
      return clientId;
    });
    revalidatePath('/admin', 'layout');
    redirect(`/admin/clients/${id}?flash=created`);
  });
}

export async function saveClient(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('clients');
    const f = readForm(formData);
    const id = f.id('id', 'Client', { required: true });
    const stored = id ? await getClient(id) : null;
    if (!stored) return failure(GONE);

    const values = readClient(f);
    if (f.invalid) return f.error();

    // Only new contact details can create a new duplicate.
    const changed = {
      email: values.email === stored.email ? null : values.email,
      phone: values.phone === stored.phone ? null : values.phone,
    };
    const warning = await duplicateWarning(f, changed, stored.id);
    if (warning) return warning;

    const saved = await transaction(async (tx) => {
      const before = await lockClient(stored.id, tx);
      if (!before) return false;
      await updateClient(stored.id, values, tx);

      const log = (body: string) => logActivity({ entity: 'client', entityId: stored.id, body, userId: user.id }, tx);
      if (before.status !== values.status) {
        await log(`Status changed from ${labelOf(CLIENT_STATUSES, before.status)} to ${labelOf(CLIENT_STATUSES, values.status)}`);
      }
      const fields = (Object.keys(FIELD_NAMES) as (keyof typeof FIELD_NAMES)[]).filter((key) => before[key] !== values[key]);
      if (fields.length) await log(`Updated: ${fields.map((key) => FIELD_NAMES[key]).join(', ')}`);
      return true;
    });
    if (!saved) return failure(GONE);

    revalidatePath('/admin', 'layout');
    redirect(`/admin/clients/${stored.id}?flash=saved`);
  });
}

const blocked = (what: string) =>
  failure(`This client can't be deleted because it has ${what}. Set its status to Inactive instead.`);

const isStillReferenced = (error: unknown) =>
  ['ER_ROW_IS_REFERENCED_2', 'ER_ROW_IS_REFERENCED'].includes((error as { code?: string } | null)?.code ?? '');

export async function deleteClient(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requireOwner();
    const f = readForm(formData);
    const id = f.id('id', 'Client', { required: true });
    if (!id) return failure(GONE);

    try {
      const problem = await transaction(async (tx) => {
        if (!(await lockClient(id, tx))) return failure(GONE);
        const dependants = describeCounts(await clientDependants(id, tx));
        if (dependants) return blocked(dependants);
        await tx.run('DELETE FROM clients WHERE id = ?', [id]);
        await deleteActivities('client', id, tx);
        return null;
      });
      if (problem) return problem;
    } catch (error) {
      if (isStillReferenced(error)) return blocked('projects, invoices or payments');
      throw error;
    }

    revalidatePath('/admin', 'layout');
    redirect('/admin/clients?flash=deleted');
  });
}
