import { formatMoney, moneyEntries, type MoneyByCurrency } from '@/lib/crm/money';

/** What a filtered list comes to, above its table. Each currency has its own total. */
export function FilterTotals({ count, one, many, totals }: { count: number; one: string; many: string; totals: MoneyByCurrency }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-b border-[color:var(--crm-line)] px-4 py-3 text-sm tabular-nums text-zinc-400">
      <span>
        {count} {count === 1 ? one : many}
      </span>
      {moneyEntries(totals).map(([currency, cents]) => (
        <span key={currency} className="whitespace-nowrap font-semibold text-white">
          {formatMoney(cents, currency)}
        </span>
      ))}
    </p>
  );
}
