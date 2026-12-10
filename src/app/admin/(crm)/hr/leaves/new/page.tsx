import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { ActionForm, Combobox, Field, Input, Select, SubmitButton, Textarea } from '@/components/admin/form';
import { EmptyState, PageHeader, Panel } from '@/components/admin/ui';
import { LEAVE_KINDS, LEAVE_STATUSES } from '@/lib/crm/constants';
import { today } from '@/lib/crm/dates';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { employeeChoices } from '@/server/hr';
import { createLeave } from '../../actions';

export const metadata: Metadata = { title: 'New leave request' };

export default async function NewLeavePage({
  searchParams,
}: {
  searchParams: Promise<{ employee?: string | string[] }>;
}) {
  await requirePermission('hr');
  const choices = await employeeChoices();
  const defaultEmployee = parseId((await searchParams).employee);
  const current = today(new Date());

  return (
    <>
      <PageHeader back={{ href: '/admin/hr/leaves', label: 'Leaves' }} title="New leave request" />
      <div className="max-w-3xl">
        <Panel>
          {choices.length === 0 ? (
            <EmptyState
              title="No active employees"
              action={
                <Link href="/admin/hr/new" className="crm-btn-primary">
                  Add employee first
                </Link>
              }
            >
              Add an employee profile before creating a leave request.
            </EmptyState>
          ) : (
            <ActionForm action={createLeave} label="New leave request" className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field name="employee_id" label="Employee" required className="sm:col-span-2">
                  <Combobox
                    name="employee_id"
                    options={choices}
                    defaultValue={defaultEmployee ? String(defaultEmployee) : ''}
                    placeholder="Select employee…"
                  />
                </Field>
                <Field name="kind" label="Leave type" required>
                  <Select name="kind" options={LEAVE_KINDS} defaultValue="annual" />
                </Field>
                <Field name="status" label="Status" required>
                  <Select name="status" options={LEAVE_STATUSES} defaultValue="pending" />
                </Field>
                <Field name="start_date" label="Start date" required>
                  <Input name="start_date" type="date" dir="ltr" defaultValue={current} />
                </Field>
                <Field name="end_date" label="End date" required>
                  <Input name="end_date" type="date" dir="ltr" defaultValue={current} />
                </Field>
                <Field name="days" label="Days" hint="Leave blank to calculate automatically from start and end date.">
                  <Input name="days" type="number" step="0.5" min="0.5" max="365" dir="ltr" placeholder="Auto" />
                </Field>
                <Field name="reason" label="Reason / notes" className="sm:col-span-2">
                  <Textarea name="reason" maxLength={2000} />
                </Field>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Link href="/admin/hr/leaves" className="crm-btn-ghost">
                  Cancel
                </Link>
                <SubmitButton>Save leave request</SubmitButton>
              </div>
            </ActionForm>
          )}
        </Panel>
      </div>
    </>
  );
}
