'use server';

import { revalidatePath } from 'next/cache';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { ACTIVITY_KINDS, type ActivityEntity } from '@/lib/crm/constants';
import { runAction } from '@/server/action';
import { logActivity } from '@/server/activities';
import { requirePermission, requireUser } from '@/server/auth/session';
import { readForm } from '@/server/form';
import { exists } from '@/server/lookups';

const TABLE = { request: 'requests', client: 'clients', project: 'projects', invoice: 'invoices' } as const;

export async function addNote(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const f = readForm(formData);
    const entity = f.raw('entity');
    // Invoices belong to finance, which only owners can see.
    const user =
      entity === 'invoice'
        ? await requirePermission('finance')
        : entity === 'client'
          ? await requirePermission('clients')
          : await requireUser();

    const entityId = f.id('entityId', 'Record', { required: true });
    const kind = f.option('kind', 'Kind', ACTIVITY_KINDS, 'note');
    const body = f.text('body', 'Note', { required: true, max: 5000 });
    if (!f.raw('body')) return failure('Write something first.');
    if (f.invalid || !entityId) return failure(f.error().fieldErrors?.body ?? 'This record does not exist.');
    if (!Object.hasOwn(TABLE, entity)) return failure('This record does not exist.');
    const known = entity as ActivityEntity;
    if (!(await exists(TABLE[known], entityId))) return failure('This record does not exist.');

    await logActivity({ entity: known, entityId, kind, body, userId: user.id });
    revalidatePath('/admin', 'layout');
    return success('Added.');
  });
}
