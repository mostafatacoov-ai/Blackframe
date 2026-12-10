import Form from 'next/form';
import Link from '@/components/admin/Link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Input } from '../form';

/** The search box of a list page, with any extra filters as children. Keeps the other query values in `keep`. */
export function ListSearch({
  path,
  q,
  placeholder,
  keep = {},
  filters = '',
  clearHref,
  children,
}: {
  path: string;
  q: string;
  placeholder: string;
  keep?: Record<string, string>;
  /** Changes whenever one of the extra filters does. */
  filters?: string;
  /** Shown as "Clear" while something is being filtered. */
  clearHref?: string | false;
  children?: ReactNode;
}) {
  return (
    // The key makes the inputs follow the address bar after a click on "Clear" or the back button.
    <Form key={`${q}|${filters}`} action={path} role="search" className={cn('flex items-center gap-2', children && 'flex-wrap')}>
      {Object.entries(keep).map(([name, value]) => value && <input key={name} type="hidden" name={name} value={value} />)}
      <Input
        type="search"
        name="q"
        defaultValue={q}
        maxLength={100}
        aria-label={placeholder}
        placeholder={placeholder}
        className={children ? 'min-w-0 flex-[1_1_14rem] sm:max-w-xs' : 'min-w-0 flex-[1_1_8rem] sm:w-64 sm:flex-none'}
      />
      {children}
      <button type="submit" className="crm-btn-secondary h-10">
        {children ? 'Apply' : 'Search'}
      </button>
      {clearHref && (
        <Link href={clearHref} className="crm-btn-ghost h-10">
          Clear
        </Link>
      )}
    </Form>
  );
}
