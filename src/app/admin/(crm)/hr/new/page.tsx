import type { Metadata } from 'next';
import { EmployeeForm } from '@/components/admin/hr/EmployeeForm';
import { PageHeader } from '@/components/admin/ui';
import { hasPermission } from '@/lib/crm/permissions';
import { MIN_PASSWORD_LENGTH } from '@/server/auth/password';
import { requirePermission } from '@/server/auth/session';
import { unlinkedUserChoices } from '@/server/hr';
import { getBusinessSettings } from '@/server/settings';
import { createEmployee } from '../actions';

export const metadata: Metadata = { title: 'Add employee' };

export default async function NewEmployeePage() {
  const actor = await requirePermission('hr');
  const [business, userChoices] = await Promise.all([getBusinessSettings(), unlinkedUserChoices()]);

  return (
    <>
      <PageHeader back={{ href: '/admin/hr', label: 'Employees' }} title="Add employee" />
      <EmployeeForm
        action={createEmployee}
        defaultCurrency={business.currency}
        userChoices={userChoices}
        canCreateLogin={hasPermission(actor, 'settings')}
        canAssignAdmin={actor.role === 'owner'}
        minPasswordLength={MIN_PASSWORD_LENGTH}
        cancelHref="/admin/hr"
        submitLabel="Add employee"
      />
    </>
  );
}
