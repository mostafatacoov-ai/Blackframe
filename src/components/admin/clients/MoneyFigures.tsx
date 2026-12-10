import { cn } from '@/lib/cn';
import type { MoneyByCurrency } from '@/lib/crm/money';
import { MoneyList } from '../ui';

/** A row of totals at the top of a money panel. Owners only. */
export function MoneyFigures({ items }: { items: { label: string; totals: MoneyByCurrency; danger?: boolean }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
      {items.map(({ label, totals, danger }) => (
        <div key={label}>
          <dt className="text-[13px] text-zinc-400">{label}</dt>
          <dd className={cn('mt-1 font-semibold', danger ? 'text-rose-300' : 'text-white')}>
            <MoneyList totals={totals} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
