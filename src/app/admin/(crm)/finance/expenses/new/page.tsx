import type { Metadata } from 'next';
import { ExpenseForm } from '@/components/admin/finance/ExpenseForm';
import { PageHeader } from '@/components/admin/ui';
import { today } from '@/lib/crm/dates';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { projectChoices } from '@/server/lookups';
import { getBusinessSettings } from '@/server/settings';

export const metadata: Metadata = { title: 'Add expense' };

export default async function NewExpensePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission('finance');
  const projectId = parseId((await searchParams).project);
  const [projects, business] = await Promise.all([projectChoices(), getBusinessSettings()]);
  const project = projects.find((p) => p.value === String(projectId));
  const back = project
    ? { href: `/admin/projects/${project.value}`, label: project.label }
    : { href: '/admin/finance/expenses', label: 'Expenses' };
  const day = today();

  return (
    <>
      <PageHeader title="Add expense" back={back} />
      <ExpenseForm
        values={{
          id: null,
          description: '',
          category: '',
          vendor: '',
          amount: '',
          currency: business.currency,
          spentOn: day,
          method: 'bank',
          projectId: project?.value ?? '',
          notes: '',
        }}
        projects={projects}
        today={day}
        cancelHref={back.href}
      />
    </>
  );
}
