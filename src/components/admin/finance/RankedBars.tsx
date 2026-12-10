import Link from '@/components/admin/Link';
import { formatMoney, type Cents } from '@/lib/crm/money';

export interface RankedItem {
  label: string;
  total: Cents;
  href: string;
}

/** Amounts as bars on one baseline, in the order given: the largest first. */
export function RankedBars({ items, currency, color }: { items: RankedItem[]; currency: string; color: string }) {
  const largest = Math.max(...items.map((i) => i.total), 1);
  return (
    <ol className="space-y-3.5">
      {items.map((item) => (
        <li key={item.href} className="text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <Link href={item.href} className="min-w-0 truncate text-zinc-200 underline-offset-4 hover:text-white hover:underline">
              <bdi>{item.label}</bdi>
            </Link>
            <span className="whitespace-nowrap tabular-nums text-zinc-100">{formatMoney(item.total, currency)}</span>
          </div>
          <div
            aria-hidden
            className="mt-1.5 h-2 min-w-0.5 rounded-r"
            style={{ width: `${(item.total / largest) * 100}%`, background: color }}
          />
        </li>
      ))}
    </ol>
  );
}
