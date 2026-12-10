import Link from '@/components/admin/Link';
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { findOption, type Option, type Tone } from '@/lib/crm/constants';
import { formatMoney, moneyEntries, type MoneyByCurrency } from '@/lib/crm/money';
import { cn } from '@/lib/cn';

// Building blocks for CRM screens. None of them need the browser, so they work in
// server and client components alike. Form controls are in form.tsx.

const TONES: Record<Tone, { badge: string; dot: string }> = {
  neutral: { badge: 'border-white/10 bg-white/[0.05] text-zinc-300', dot: 'bg-zinc-400' },
  info: { badge: 'border-sky-400/20 bg-sky-400/10 text-sky-200', dot: 'bg-sky-400' },
  accent: { badge: 'border-amber-400/25 bg-amber-400/10 text-amber-200', dot: 'bg-amber-400' },
  violet: { badge: 'border-violet-400/25 bg-violet-400/10 text-violet-200', dot: 'bg-violet-400' },
  success: { badge: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-200', dot: 'bg-emerald-400' },
  warning: { badge: 'border-orange-400/25 bg-orange-400/10 text-orange-200', dot: 'bg-orange-400' },
  danger: { badge: 'border-rose-400/25 bg-rose-400/10 text-rose-200', dot: 'bg-rose-400' },
};

export const toneDot = (tone: Tone) => TONES[tone].dot;

export function Badge({ tone = 'neutral', dot, children }: { tone?: Tone; dot?: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium',
        TONES[tone].badge
      )}
    >
      {dot && <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', TONES[tone].dot)} />}
      {children}
    </span>
  );
}

/** <StatusBadge options={REQUEST_STATUSES} value={request.status} /> */
export function StatusBadge({ options, value }: { options: Option[]; value: string | null | undefined }) {
  const option = findOption(options, value);
  return (
    <Badge tone={option.tone} dot>
      {option.label}
    </Badge>
  );
}

export function PageHeader({
  title,
  description,
  back,
  badges,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  back?: { href: string; label: string };
  badges?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="crm-no-print mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-[13px] text-zinc-400 hover:text-white">
            <ChevronLeft aria-hidden className="h-3.5 w-3.5" />
            {back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 dir="auto" className="min-w-0 break-words font-display text-2xl font-semibold tracking-tight text-white">
            {title}
          </h1>
          {badges}
        </div>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  flush,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  /** No padding around the content: for tables and lists. */
  flush?: boolean;
  className?: string;
}) {
  return (
    <section className={cn('crm-panel', className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--crm-line)] px-4 py-3 sm:px-5">
          <div>
            {title && <h2 className="text-sm font-semibold text-white">{title}</h2>}
            {description && <p className="mt-0.5 text-[13px] text-zinc-400">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={flush ? undefined : 'p-4 sm:p-5'}>{children}</div>
    </section>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <p className="font-medium text-zinc-200">{title}</p>
      {children && <p className="mt-1.5 max-w-sm text-sm text-zinc-400">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Notice({ tone = 'info', title, children, action }: { tone?: 'info' | 'warning' | 'danger' | 'success'; title?: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : undefined}
      className={cn('flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm', TONES[tone].badge)}
    >
      <div className="min-w-0">
        {title && <p className="font-semibold text-white">{title}</p>}
        {children && <div className="text-zinc-200">{children}</div>}
      </div>
      {action}
    </div>
  );
}

/** A single headline number. Use at most four or five in a row. */
export function Stat({ label, value, hint, href, tone }: { label: string; value: ReactNode; hint?: ReactNode; href?: string; tone?: Tone }) {
  const body = (
    <>
      <span className="flex items-center gap-2 text-[13px] text-zinc-400">
        {tone && <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', TONES[tone].dot)} />}
        {label}
      </span>
      <span className="mt-2 block font-display text-2xl font-semibold tracking-tight text-white">{value}</span>
      {hint && <span className="mt-1 block text-[13px] text-zinc-400">{hint}</span>}
    </>
  );
  return href ? (
    <Link href={href} className="crm-panel block p-4 transition-colors hover:border-white/20 sm:p-5">
      {body}
    </Link>
  ) : (
    <div className="crm-panel p-4 sm:p-5">{body}</div>
  );
}

/** Totals in several currencies, one per line. They are never added together. */
export function MoneyList({ totals, empty = '0' }: { totals: MoneyByCurrency; empty?: ReactNode }) {
  const entries = moneyEntries(totals);
  if (!entries.length) return <span className="text-zinc-400">{empty}</span>;
  return (
    <>
      {entries.map(([currency, cents]) => (
        <span key={currency} className="block whitespace-nowrap tabular-nums">
          {formatMoney(cents, currency, { compact: true })}
        </span>
      ))}
    </>
  );
}

/** Label and value pairs. Rows whose value is null, undefined or '' are left out. */
export function Details({ rows }: { rows: [label: string, value: ReactNode][] }) {
  const shown = rows.filter(([, value]) => value !== null && value !== undefined && value !== false && value !== '');
  return (
    <dl className="space-y-3 text-sm">
      {shown.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3">
          <dt className="text-zinc-400">{label}</dt>
          <dd dir="auto" className="min-w-0 break-words text-left text-zinc-100">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Wraps a table so that it scrolls sideways on small screens. Use with <table className="crm-table">. */
export function TableScroll({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="relative overflow-x-auto">
      {children}
    </div>
  );
}

/** Links that set one query parameter, such as a status filter. `href` is built by the page. */
export function FilterTabs({ items, label }: { items: { label: string; href: string; active: boolean; count?: number }[]; label: string }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? 'page' : undefined}
          className={cn(
            'inline-flex h-8 items-center gap-2 rounded-lg px-3 text-[13px] font-medium transition-colors',
            item.active ? 'bg-white/[0.1] text-white' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100'
          )}
        >
          {item.label}
          {item.count !== undefined && <span className="tabular-nums text-zinc-400">{item.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

type Query = Record<string, string | number | null | undefined>;

/** Query string helper: withQuery('/admin/clients', { q, page: 2 }) leaves out empty values. */
export function withQuery(path: string, query: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined && value !== '') params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

export function Pagination({ page, pageSize, total, path, query }: { page: number; pageSize: number; total: number; path: string; query: Query }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;
  const first = (page - 1) * pageSize + 1;
  const link = (target: number, label: string, icon: ReactNode) =>
    target >= 1 && target <= pages ? (
      <Link href={withQuery(path, { ...query, page: target === 1 ? null : target })} aria-label={label} className="crm-btn-icon">
        {icon}
      </Link>
    ) : (
      <span aria-hidden className="crm-btn-icon opacity-30">
        {icon}
      </span>
    );
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4 border-t border-[color:var(--crm-line)] px-4 py-2 text-[13px] text-zinc-400">
      <span className="tabular-nums">
        {first}–{Math.min(total, page * pageSize)} of {total}
      </span>
      <span className="flex items-center gap-1">
        {link(page - 1, 'Previous page', <ChevronLeft className="h-4 w-4" />)}
        {link(page + 1, 'Next page', <ChevronRight className="h-4 w-4" />)}
      </span>
    </nav>
  );
}
