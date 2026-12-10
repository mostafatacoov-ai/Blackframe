import Link from '@/components/admin/Link';
import { CURRENCIES } from '@/lib/crm/constants';
import { formatMoney, toCents, type MoneyByCurrency } from '@/lib/crm/money';
import { financeSummary } from '@/server/finance';
import type { Project } from '@/server/projects';
import { MoneyFigures } from '../clients/MoneyFigures';
import { Panel } from '../ui';

/** A project's budget and totals. Only render it for owners. */
export async function ProjectMoney({ project }: { project: Project }) {
  const { invoiced, received, outstanding, expenses } = await financeSummary({ projectId: project.id });

  const ids = `client=${project.client_id}&project=${project.id}`;
  const margin: MoneyByCurrency = {};
  for (const c of CURRENCIES) margin[c] = (received[c] ?? 0) - (expenses[c] ?? 0);

  return (
    <Panel
      title="Money"
      actions={
        <>
          <Link href={`/admin/finance/expenses/new?project=${project.id}`} className="crm-btn-ghost">
            Add expense
          </Link>
          <Link href={`/admin/finance/payments/new?${ids}`} className="crm-btn-ghost">
            Record payment
          </Link>
          <Link href={`/admin/finance/invoices/new?${ids}`} className="crm-btn-secondary">
            New invoice
          </Link>
        </>
      }
    >
      <p className="mb-5 text-sm text-zinc-300">
        Budget:{' '}
        {project.budget === null ? (
          <span className="text-zinc-400">not set</span>
        ) : (
          <span className="font-semibold tabular-nums text-white">
            {formatMoney(toCents(project.budget), project.currency, { compact: true })}
          </span>
        )}
      </p>
      <MoneyFigures
        items={[
          { label: 'Invoiced', totals: invoiced },
          { label: 'Received', totals: received },
          { label: 'Outstanding', totals: outstanding },
          { label: 'Expenses', totals: expenses },
          { label: 'Margin', totals: margin },
        ]}
      />
      <p className="mt-4 text-[13px] text-zinc-400">Margin is what was received, less expenses, in each currency.</p>
    </Panel>
  );
}
