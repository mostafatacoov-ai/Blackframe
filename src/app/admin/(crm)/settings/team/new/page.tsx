import type { Metadata } from 'next';
import { MemberFields } from '@/components/admin/settings/MemberFields';
import { PasswordForm } from '@/components/admin/settings/PasswordForm';
import { PageHeader } from '@/components/admin/ui';
import { hasPermission } from '@/lib/crm/permissions';
import { MIN_PASSWORD_LENGTH } from '@/server/auth/password';
import { requirePermission } from '@/server/auth/session';
import { db } from '@/server/db';
import { parseId } from '@/server/form';
import { addMember } from '../actions';

export const metadata: Metadata = { title: 'Add user' };

export default async function NewMemberPage({
  searchParams,
}: {
  searchParams: Promise<{ employee?: string | string[] }>;
}) {
  const actor = await requirePermission('settings');
  const empId = hasPermission(actor, 'hr') ? parseId((await searchParams).employee) : null;
  const employee = empId
    ? await db.row<{ id: number; name: string; email: string | null; user_id: number | null }>(
        'SELECT id, name, email, user_id FROM employees WHERE id = ?',
        [empId]
      )
    : null;
  const linkable = employee && employee.user_id === null ? employee : null;

  return (
    <>
      <PageHeader
        back={{ href: '/admin/settings/team', label: 'Users & rules' }}
        title="Add user"
        description={
          linkable
            ? `Creating a CRM login linked to employee ${linkable.name}.`
            : 'Create an account for an employee or another admin and set their CRM access rules.'
        }
      />
      <div className="max-w-3xl">
        <PasswordForm
          action={addMember}
          minLength={MIN_PASSWORD_LENGTH}
          submitLabel="Create account"
          primary
          doneTitle="Account created"
        >
          {linkable && <input type="hidden" name="employee_id" value={linkable.id} />}
          <div className="mb-5">
            <MemberFields
              canAssignAdmin={actor.role === 'owner'}
              defaultName={linkable?.name}
              defaultEmail={linkable?.email ?? undefined}
            />
          </div>
        </PasswordForm>
      </div>
    </>
  );
}
