import type { NextRequest } from 'next/server';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, labelOf } from '@/lib/crm/constants';
import { today } from '@/lib/crm/dates';
import { requirePermission } from '@/server/auth/session';
import { csvResponse } from '@/server/csv';
import { expenseFilter, listExpenses } from '@/server/expenses';

/** Every expense that matches the filters of the list the link was on. */
export async function GET(request: NextRequest) {
  await requirePermission('finance');
  const expenses = await listExpenses(expenseFilter(Object.fromEntries(request.nextUrl.searchParams)));

  return csvResponse(
    `expenses-${today()}.csv`,
    ['Paid on', 'Description', 'Category', 'Paid to', 'Project', 'Currency', 'Amount', 'Method', 'Notes'],
    expenses.map((expense) => [
      expense.spent_on,
      expense.description,
      labelOf(EXPENSE_CATEGORIES, expense.category),
      expense.vendor,
      expense.project_name,
      expense.currency,
      expense.amount,
      labelOf(PAYMENT_METHODS, expense.method),
      expense.notes,
    ])
  );
}
