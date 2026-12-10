'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { failure, type ActionState } from '@/lib/crm/action-state';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '@/lib/crm/constants';
import { today } from '@/lib/crm/dates';
import { runAction } from '@/server/action';
import { requirePermission } from '@/server/auth/session';
import { deleteExpense, getExpense, insertExpense, updateExpense, type ExpenseValues } from '@/server/expenses';
import { readForm } from '@/server/form';
import { exists } from '@/server/lookups';

type Form = ReturnType<typeof readForm>;

const GONE = 'This expense no longer exists.';

async function readExpense(f: Form): Promise<ExpenseValues | null> {
  const description = f.text('description', 'Description', { required: true, max: 255 });
  const category = f.option('category', 'Category', EXPENSE_CATEGORIES);
  const vendor = f.text('vendor', 'Paid to', { max: 160 });
  const amount = f.money('amount', 'Amount', { required: true, min: 1 });
  const currency = f.currency();
  const method = f.option('method', 'Method', PAYMENT_METHODS);
  const spent_on = f.date('spent_on', 'Date', { required: true });
  if (spent_on && spent_on > today()) f.fail('spent_on', "The date can't be in the future.");
  const project_id = f.id('project_id', 'Project');
  if (project_id && !(await exists('projects', project_id))) f.fail('project_id', 'This project no longer exists.');
  const notes = f.text('notes', 'Notes', { max: 500 });
  if (f.invalid || !amount || !spent_on) return null;
  return { description, category, vendor, amount, currency, method, spent_on, project_id, notes };
}

export async function createExpense(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await requirePermission('finance');
    const f = readForm(formData);
    const values = await readExpense(f);
    if (!values) return f.error();
    await insertExpense(values, user.id);
    revalidatePath('/admin', 'layout');
    redirect('/admin/finance/expenses?flash=created');
  });
}

export async function saveExpense(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('finance');
    const f = readForm(formData);
    const id = f.id('id', 'Expense', { required: true });
    if (!id || !(await getExpense(id))) return failure(GONE);
    const values = await readExpense(f);
    if (!values) return f.error();
    await updateExpense(id, values);
    revalidatePath('/admin', 'layout');
    redirect('/admin/finance/expenses?flash=saved');
  });
}

export async function removeExpense(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('finance');
    const f = readForm(formData);
    const id = f.id('id', 'Expense', { required: true });
    if (!id || !(await getExpense(id))) return failure(GONE);
    await deleteExpense(id);
    revalidatePath('/admin', 'layout');
    redirect('/admin/finance/expenses?flash=deleted');
  });
}
