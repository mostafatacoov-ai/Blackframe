'use client';

import Link from '@/components/admin/Link';
import { createExpense, saveExpense } from '@/app/admin/(crm)/finance/expenses/actions';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '@/lib/crm/constants';
import type { ProjectChoice } from '@/server/lookups';
import { ActionForm, Combobox, Field, Input, MoneyInput, Select, SubmitButton, Textarea } from '../form';
import { Panel } from '../ui';

export interface ExpenseFormValues {
  /** Null for a new expense. */
  id: number | null;
  description: string;
  category: string;
  vendor: string;
  amount: string;
  currency: string;
  spentOn: string;
  method: string;
  projectId: string;
  notes: string;
}

export function ExpenseForm({
  values,
  projects,
  today,
  cancelHref,
}: {
  values: ExpenseFormValues;
  projects: ProjectChoice[];
  today: string;
  cancelHref: string;
}) {
  return (
    <ActionForm action={values.id ? saveExpense : createExpense} className="max-w-3xl space-y-5">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <Panel title="Expense">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="description" label="Description" required className="sm:col-span-2">
            <Input name="description" defaultValue={values.description} maxLength={255} />
          </Field>
          <Field name="amount" label="Amount" required>
            <MoneyInput name="amount" defaultValue={values.amount} defaultCurrency={values.currency} />
          </Field>
          <Field name="spent_on" label="Paid on" required>
            <Input type="date" name="spent_on" dir="ltr" defaultValue={values.spentOn} max={today} />
          </Field>
          <Field name="category" label="Category" required>
            <Select name="category" options={EXPENSE_CATEGORIES} placeholder="Choose a category" defaultValue={values.category} />
          </Field>
          <Field name="method" label="Method">
            <Select name="method" options={PAYMENT_METHODS} defaultValue={values.method} />
          </Field>
          <Field name="vendor" label="Paid to">
            <Input name="vendor" defaultValue={values.vendor} maxLength={160} />
          </Field>
          <Field name="project_id" label="Project" hint="Counts against what the project earned.">
            <Combobox name="project_id" options={projects} defaultValue={values.projectId} placeholder="No project" />
          </Field>
          <Field name="notes" label="Notes" className="sm:col-span-2">
            <Textarea name="notes" rows={3} defaultValue={values.notes} maxLength={500} />
          </Field>
        </div>
      </Panel>
      <div className="flex justify-end gap-2">
        <Link href={cancelHref} className="crm-btn-ghost">
          Cancel
        </Link>
        <SubmitButton>{values.id ? 'Save changes' : 'Add expense'}</SubmitButton>
      </div>
    </ActionForm>
  );
}
