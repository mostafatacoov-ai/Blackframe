import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ExpenseForm } from '@/components/admin/finance/ExpenseForm';
import { ActionButton } from '@/components/admin/form';
import { PageHeader } from '@/components/admin/ui';
import { formatDate, today } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import { requirePermission } from '@/server/auth/session';
import { getExpense } from '@/server/expenses';
import { parseId } from '@/server/form';
import { projectChoices } from '@/server/lookups';
import { removeExpense } from '../../actions';

export const metadata: Metadata = { title: 'Edit expense' };

export default async function EditExpensePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission('finance');
  const id = parseId((await params).id);
  const expense = id ? await getExpense(id) : null;
  if (!expense) notFound();
  const projects = await projectChoices();

  return (
    <>
      <PageHeader
        title="Edit expense"
        back={{ href: '/admin/finance/expenses', label: 'Expenses' }}
        actions={
          <ActionButton
            action={removeExpense}
            fields={{ id: expense.id }}
            variant="danger"
            confirm={{
              title: 'Delete this expense?',
              body: (
                <>
                  <bdi>{expense.description}</bdi>, {formatMoney(toCents(expense.amount), expense.currency)} on{' '}
                  {formatDate(expense.spent_on)}. It will no longer count in any total.
                </>
              ),
              confirmLabel: 'Delete expense',
              danger: true,
            }}
          >
            Delete
          </ActionButton>
        }
      />
      <ExpenseForm
        values={{
          id: expense.id,
          description: expense.description,
          category: expense.category,
          vendor: expense.vendor ?? '',
          amount: expense.amount,
          currency: expense.currency,
          spentOn: expense.spent_on,
          method: expense.method,
          projectId: expense.project_id ? String(expense.project_id) : '',
          notes: expense.notes ?? '',
        }}
        projects={projects}
        today={today()}
        cancelHref="/admin/finance/expenses"
      />
    </>
  );
}
