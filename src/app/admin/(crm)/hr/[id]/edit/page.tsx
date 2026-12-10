import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ActionButton } from '@/components/admin/form';
import { EmployeeForm } from '@/components/admin/hr/EmployeeForm';
import { PageHeader, Panel } from '@/components/admin/ui';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { getEmployee, unlinkedUserChoices } from '@/server/hr';
import { getBusinessSettings } from '@/server/settings';
import { removeEmployee, saveEmployee } from '../../actions';

export const metadata: Metadata = { title: 'Edit employee' };

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission('hr');
  const id = parseId((await params).id);
  const employee = id && (await getEmployee(id));
  if (!employee) notFound();

  const [business, userChoices] = await Promise.all([
    getBusinessSettings(),
    unlinkedUserChoices(employee.user_id),
  ]);

  return (
    <>
      <PageHeader back={{ href: `/admin/hr/${employee.id}`, label: employee.name }} title="Edit employee" />
      <EmployeeForm
        action={saveEmployee}
        employee={employee}
        defaultCurrency={business.currency}
        userChoices={userChoices}
        cancelHref={`/admin/hr/${employee.id}`}
        submitLabel="Save changes"
      />

      <div className="mt-6 max-w-4xl">
        <Panel title="Delete employee profile">
          <p className="mb-4 text-sm text-zinc-300">
            Deleting this HR profile removes their attendance and leave records. Their linked CRM user account (if any) is kept untouched.
          </p>
          <ActionButton
            action={removeEmployee}
            fields={{ id: employee.id }}
            variant="danger"
            confirm={{
              title: 'Delete this employee profile?',
              body: (
                <>
                  <bdi>{employee.name}</bdi> and their attendance and leave history will be permanently deleted.
                </>
              ),
              confirmLabel: 'Delete employee',
              danger: true,
            }}
          >
            Delete employee
          </ActionButton>
        </Panel>
      </div>
    </>
  );
}
